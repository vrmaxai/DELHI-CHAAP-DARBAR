import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Delhi Chaap Darbar — Kolar Road, Bhopal)
   Tagline: THE KING OF SOYA CHAAP | 100% PURE VEG · HIGH PROTEIN
   Verified Address: Shop No. 3, JK Food Corner, Near JK Hospital,
                     J.K Town Rd, Shirdipuram, Kolar Rd, Bhopal, MP 462042
   Verified Phones: 7836942409, 6262084672, 6280440527
   Available on Zomato & Swiggy | Free Home Delivery up to 2 KM | ₹1–200
   100% Menu-Matched Categories from Official Menu Cards:
   1. Veg Tandoori Item (Soya Chaap):
      - Malai Chaap (Bestseller), Afghani Chaap (Bestseller), Punjabi Chaap (Bestseller),
        Achaari Chaap, Amritsari Chaap, Garlic Chaap, Lemon Chaap, Hariyali Chaap,
        Stuffed Malai Chaap, Stuffed Masala Chaap, Malai Chatkara Chaap (Bestseller),
        Jagga Daku Chaap (Bestseller), Masala Chaap, Veg Chicken Tikka Chaap,
        Veg Fish Tikka Chaap, M Khalifa Chaap, Sunny Chaap, Doraemon Chaap
   2. Special Chaap Gravy (100% Pure Veg Soya):
      - Amritsari Chaap Gravy (Bestseller), Veg Mutton Chaap Gravy (Bestseller),
        Veg Rogan Josh (Bestseller), Veg Punjabi Chicken Chaap Gravy,
        Veg Tawa Chicken Chaap Gravy, Veg Butter Chicken Chaap Gravy,
        Veg Keema Kaleji Chaap Gravy, Veg Korma Chaap Gravy, Veg Kadhai Chicken Chaap Gravy,
        Veg Mutton Rara Gravy (Bestseller), Veg Handi Chicken Chaap Gravy,
        Veg Punjabi Chatkara Gravy, Tawa Chaap Masala Gravy, Veg Beli Ram Chicken Chaap Gravy,
        Veg Black Mutton Chaap Gravy, Bahubali Chicken Chaap Gravy, Veg Chicken Chaap Do Pyaja
   3. Special Chaap Roll:
      - Malai, Afghani, Achaari, Punjabi, Amritsari, Garlic, Lemon, Stuffed Malai,
        Stuffed Masala, Masala Chaap Roll, Veg Chicken Tikka Roll, Veg Fish Tikka Roll,
        Paneer Tikka Roll, Mushroom Tikka Roll, Paneer Mushroom Tikka Roll
   4. Paneer & Mushroom Tandoori:
      - Paneer Tikka, Lemon Paneer Tikka, Malai Paneer Tikka, Achaari Paneer Tikka,
        Hariyali Paneer Tikka, Chilli Paneer, Mushroom Tikka, Lemon/Achaari/Spicy Mushroom Tikka,
        Paneer Mushroom Tikka
   5. Veg Chaap Fry Item:
      - Soya Chaap Wings, Crispy Soya Chaap, Soya Lollipop, Surmai Chaap,
        Veg Crispy Leg Piece, Veg Chicken Popcorn
   6. Mix Chaap Platter & Student Combo (Bestseller):
      - Spicy + Creamy Mix Chaap Platter & Mega Platter (Malai+Afghani+Punjabi+Masala+Lemon+Stuffed+Paneer+Mushroom)
      - Student Combo: Amritsari / Punjabi / Veg Mutton Chaap Gravy + 2 Rumali Roti
   7. Main Course (Paneer Gravy & Dal):
      - Dal Makhni, Matar Paneer, Butter Paneer Masala, Kadhai Paneer, Shahi Paneer,
        Tawa Paneer Gravy, Paneer Lababdar, Chilli Paneer Gravy, Tawa Mushroom Gravy, Paneer Do Pyaja
   8. Biryani (100% Pure Veg):
      - Veg Chicken Chaap Biryani (Bestseller), Veg Mutton Chaap Biryani (Bestseller), Paneer Masala Biryani
   9. Breads & Tandoori Parathas:
      - Rumali Roti, Tandoori Roti, Tandoori Butter Roti, Plain Naan, Butter Naan, Lachchha Paratha
      - Tandoori Aloo Paratha, Tandoori Aloo Pyaj Paratha, Tandoori Mix Veg Paratha, Tandoori Paneer Paratha
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Delhi Chaap Darbar team';
const SHOP_WORD = '100% pure-veg North Indian soya chaap and tandoori restaurant';
const PRODUCT_WORD = 'Malai Chaap, Afghani Chaap, Amritsari Chaap Gravy, Veg Mutton Chaap Gravy, Chaap Rolls, Paneer/Mushroom Tikka, Crispy Soya Chaap, Mix Chaap Platter, Student Combo, Paneer Mains, Veg Chaap Biryani, Rumali Roti or Tandoori Paratha';

// Complete Menu Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'malai chaap|afghani chaap|punjabi chaap|chatkara|jagga daku|stuffed chaap|tandoori chaap', w: 10, variants: [['Malai Chaap & Afghani Chaap', 5], ['Punjabi & Malai Chatkara Chaap', 5], ['Stuffed Malai & Jagga Daku Chaap', 4]] },
  { n: 'chaap gravy|amritsari|veg mutton chaap|rogan josh|mutton rara|tawa chaap|chatkara gravy',  w: 10, variants: [['Amritsari Chaap Gravy & Rumali Roti', 5], ['Veg Mutton Chaap & Veg Rogan Josh', 5], ['Veg Mutton Rara & Tawa Chaap Masala', 4]] },
  { n: 'chaap roll|malai roll|afghani roll|punjabi roll|paneer tikka roll|mushroom roll',          w: 9,  variants: [['Malai & Afghani Chaap Roll', 5], ['Punjabi & Paneer Tikka Roll', 4]] },
  { n: 'paneer tikka|mushroom tikka|chilli paneer|soya wings|crispy soya|soya lollipop|popcorn',   w: 9,  variants: [['Malai Paneer & Mushroom Tikka', 4], ['Crispy Soya Chaap, Soya Lollipop & Popcorn', 5]] },
  { n: 'platter|student combo|biryani|dal makhni|kadhai paneer|lababdar|rumali|tandoori paratha',  w: 9,  variants: [['Mix Chaap Platter & Student Combo', 5], ['Veg Chaap Biryani & Dal Makhni', 4], ['Tandoori Paneer Paratha & Butter Naan', 4]] },
];

// Dedicated Local SEO Keywords covering Kolar Rd, Shirdipuram, JK Hospital, JK Town & Bhopal
const SEO_KEYWORDS = [
  'best soya chaap on Kolar Road Bhopal',
  'Delhi Chaap Darbar Kolar Road Bhopal',
  'best Malai Chaap and Afghani Chaap in Bhopal',
  'pure veg chaap restaurant near JK Hospital Kolar',
  'best chaap rolls in Shirdipuram Kolar Road',
  'Amritsari Chaap Gravy and Rumali Roti in Bhopal',
  'veg chaap biryani on Kolar Road Bhopal',
  'best paneer tikka and mushroom tikka in Kolar Bhopal',
  'student combo chaap near JK Hospital Bhopal',
  'crispy soya chaap and soya lollipop in Bhopal',
  'mix chaap platter in Shirdipuram Bhopal',
  'pure veg North Indian food in JK Town Kolar Rd',
  'tandoori paratha and Dal Makhni on Kolar Road',
  'budget friendly soya chaap spot in Bhopal 462042',
  'Delhi style soya chaap in Kolar Bhopal',
  'best veg gravy and rumali roti in Shirdipuram',
  'high protein pure veg soya chaap in Bhopal',
  'top soya chaap outlet near JK Food Corner Bhopal',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of both menu pages
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Kolar Road location: Shop No. 3 at JK Food Corner near JK Hospital on J.K Town Rd, Shirdipuram, Kolar Road, Bhopal — plus free home delivery up to 2 KM and Zomato/Swiggy availability',
    must: /bhopal|kolar|shirdipuram|jk hospital|jk food corner|jk town|462042|zomato|swiggy|delivery|location/i,
  },
  tandoori_chaap: {
    id: 'tandoori_chaap',
    text: 'smoky Veg Tandoori Chaap: creamy Malai Chaap, Afghani Chaap, spicy Punjabi Chaap, Achaari, Amritsari, Garlic, Lemon, Hariyali, Stuffed Malai/Masala Chaap, Malai Chatkara and Jagga Daku Chaap',
    must: /malai chaap|afghani chaap|punjabi chaap|achaari|amritsari|garlic chaap|lemon chaap|hariyali|stuffed|chatkara|jagga daku|tandoori chaap|chaap/i,
  },
  chaap_gravy: {
    id: 'chaap_gravy',
    text: 'rich 100% pure-veg Special Chaap Gravies: bestselling Amritsari Chaap Gravy, Veg Mutton Chaap Gravy, Veg Rogan Josh, Veg Mutton Rara Gravy, Veg Butter/Punjabi/Tawa/Handi/Kadhai Chaap Gravy and Tawa Chaap Masala',
    must: /gravy|amritsari|veg mutton|rogan josh|rara|tawa chaap|chatkara|korma|keema kaleji|bahubali|beli ram|chaap/i,
  },
  chaap_rolls: {
    id: 'chaap_rolls',
    text: 'loaded Special Chaap Rolls: Malai, Afghani, Punjabi, Achaari, Garlic, Stuffed Malai/Masala Chaap Rolls, Paneer Tikka Roll and Mushroom Tikka Roll wrapped fresh with chutney',
    must: /roll|rolls|chaap roll|malai roll|afghani roll|punjabi roll|paneer tikka roll|mushroom tikka roll|wrap/i,
  },
  paneer_mushroom_tikka: {
    id: 'paneer_mushroom_tikka',
    text: 'smoky Paneer and Mushroom Tandoori: Malai/Achaari/Hariyali/Lemon Paneer Tikka, Chilli Paneer, Mushroom Tikka, Spicy/Achaari Mushroom Tikka and Paneer Mushroom Tikka',
    must: /paneer tikka|mushroom tikka|chilli paneer|malai paneer|achaari paneer|hariyali paneer|tandoori/i,
  },
  crispy_chaap_fry: {
    id: 'crispy_chaap_fry',
    text: 'crunchy Veg Chaap Fry snacks: Soya Chaap Wings, Crispy Soya Chaap, Soya Lollipop, Surmai Chaap, Veg Crispy Leg Piece and Veg Chicken Popcorn (100% pure veg)',
    must: /crispy|wings|lollipop|popcorn|surmai|leg piece|fry|crunchy|soya/i,
  },
  platter_student_combo: {
    id: 'platter_student_combo',
    text: 'value-packed Mix Chaap Platters and Student Combo: Spicy+Creamy Mix Chaap Platter, Mega Assorted Platter and the bestselling Student Combo (Amritsari/Punjabi/Veg Mutton Chaap Gravy + 2 Rumali Roti)',
    must: /platter|mix chaap|student combo|combo|rumali|assorted|budget|students/i,
  },
  paneer_mains_dal: {
    id: 'paneer_mains_dal',
    text: 'hearty Main Course Paneer Gravies & Dal: creamy Dal Makhni, Butter Paneer Masala, Kadhai Paneer, Shahi Paneer, Matar Paneer, Paneer Lababdar, Tawa Paneer, Paneer Do Pyaja and Tawa Mushroom Gravy',
    must: /dal makhni|dal makhani|kadhai paneer|shahi paneer|butter paneer|matar paneer|lababdar|tawa paneer|paneer do pyaja|tawa mushroom/i,
  },
  chaap_biryani: {
    id: 'chaap_biryani',
    text: 'aromatic 100% pure-veg Chaap & Paneer Biryani: bestselling Veg Chicken Chaap Biryani, Veg Mutton Chaap Biryani and Paneer Masala Biryani',
    must: /biryani|chaap biryani|paneer masala biryani|rice|aroma|spices/i,
  },
  breads_parathas: {
    id: 'breads_parathas',
    text: 'soft Rumali Roti, Naan and Tandoori Parathas: thin Rumali Roti, Tandoori Butter Roti, Butter Naan, Lachchha Paratha and stuffed Tandoori Aloo, Aloo Pyaj, Mix Veg and Paneer Parathas',
    must: /rumali|tandoori roti|naan|butter naan|lachchha|lachha|paratha|aloo paratha|paneer paratha/i,
  },
  pure_veg_protein: {
    id: 'pure_veg_protein',
    text: '100% pure-veg high-protein Delhi-style soya chaap: authentic Delhi chaap flavours with soft, juicy protein-rich soya chaap, zero real meat and pocket-friendly rates (do not mention exact rupee prices)',
    must: /pure veg|100% veg|vegetarian|protein|soya|delhi|authentic|pocket|budget|affordable|reasonable/i,
  },
  repeat: {
    id: 'repeat',
    text: 'go-to chaap spot on Kolar Road: visited with friends or ordered online from JK Food Corner and always come back for the smoky Delhi-style taste',
    must: /again|regular|always|often|repeat|friends|family|recommend|favourite|favorite|craving/i,
  },
};

// Frontend delhi-chaap-darbar-bhopal/app/page.js ke exact short chip labels (strict single-keyword isolation)
const CHIPS = {
  'Malai & Afghani Chaap': {
    id: 'chip_tandoori_chaap',
    text: 'smoky, juicy Malai Chaap, Afghani Chaap, Punjabi Chaap, Achaari, Amritsari, Garlic, Stuffed Malai/Masala, Malai Chatkara and Jagga Daku Chaap',
    must: /malai chaap|afghani chaap|punjabi chaap|achaari|amritsari|garlic chaap|lemon chaap|hariyali|stuffed|chatkara|jagga daku|chaap/i,
    forbid: /biryani|dal makhni|dal makhani|aloo paratha|popcorn|lollipop|student combo/i,
    strictRule: 'Focus strictly on Veg Tandoori Soya Chaap items (Malai Chaap, Afghani Chaap, Punjabi Chaap, Achaari, Amritsari, Garlic, Lemon, Hariyali, Stuffed Malai/Masala, Malai Chatkara, Jagga Daku Chaap). Do NOT mention Biryani, Dal Makhni, Tandoori Paratha, Soya Lollipop, Popcorn, or Student Combo.',
    personas: [
      'a soya chaap lover on Kolar Road Bhopal who came specifically for creamy Malai Chaap and Afghani Chaap, enthusiastic and satisfied tone',
      'a group of friends near JK Hospital trying Punjabi Chaap, Malai Chatkara and Jagga Daku Chaap, lively and genuine tone',
    ],
    buyerLines: [
      'You ordered Malai Chaap and Afghani Chaap right off the tandoor.',
      'You tried Punjabi Chaap, Stuffed Malai Chaap and Malai Chatkara Chaap.',
    ],
    openers: [
      'start with ordering Malai Chaap or Afghani Chaap at Delhi Chaap Darbar on Kolar Road',
      'start with how smoky, creamy and juicy their Delhi-style tandoori chaap tasted',
    ],
    middleFlows: [
      'highlight the rich buttery creaminess of Malai and Afghani Chaap or the spicy tandoori kick of Punjabi, Chatkara and Jagga Daku Chaap served with mint chutney and onions',
    ],
    seoKeywords: [
      'best Malai Chaap and Afghani Chaap in Bhopal',
      'best soya chaap on Kolar Road Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
      'Delhi style soya chaap in Kolar Bhopal',
    ],
  },
  'Chaap Gravy': {
    id: 'chip_chaap_gravy',
    text: 'rich 100% pure-veg Special Chaap Gravies — Amritsari Chaap Gravy, Veg Mutton Chaap Gravy, Veg Rogan Josh, Veg Mutton Rara and Tawa Chaap Masala',
    must: /gravy|amritsari|veg mutton|rogan josh|rara|tawa chaap|chatkara|korma|keema kaleji|bahubali|beli ram/i,
    forbid: /biryani|popcorn|lollipop|aloo paratha|roll|rolls/i,
    strictRule: 'Focus strictly on 100% pure-veg Special Chaap Gravies (Amritsari Chaap Gravy, Veg Mutton Chaap Gravy, Veg Rogan Josh, Veg Mutton Rara, Veg Butter/Punjabi/Tawa Chaap Gravy, Tawa Chaap Masala — may mention pairing with Rumali Roti or Naan). Do NOT mention Biryani, Rolls, Popcorn, or Lollipop.',
    personas: [
      'a pure-veg foodie in Bhopal thrilled by the rich Delhi-style Amritsari Chaap Gravy, Veg Rogan Josh and Veg Mutton Rara with hot Rumali Roti',
      'a family near Shirdipuram Kolar Rd ordering Veg Mutton Chaap Gravy and Tawa Chaap Masala for dinner, warm and impressed tone',
    ],
    buyerLines: [
      'You ordered Amritsari Chaap Gravy and Veg Mutton Chaap Gravy with Rumali Roti.',
      'You had Veg Rogan Josh and Veg Mutton Rara Gravy for dinner here.',
    ],
    openers: [
      'start with trying the Amritsari Chaap Gravy or Veg Mutton Chaap Gravy at Delhi Chaap Darbar',
      'start with how thick, rich and flavourful the pure-veg chaap gravies tasted with hot Rumali Roti',
    ],
    middleFlows: [
      'highlight how well the soft soya chaap soaked up the spicy Amritsari, Veg Rogan Josh or Veg Mutton Rara gravy',
    ],
    seoKeywords: [
      'Amritsari Chaap Gravy and Rumali Roti in Bhopal',
      'best veg gravy and rumali roti in Shirdipuram',
      'Delhi Chaap Darbar Kolar Road Bhopal',
      'pure veg chaap restaurant near JK Hospital Kolar',
    ],
  },
  'Chaap Rolls': {
    id: 'chip_chaap_rolls',
    text: 'loaded Special Chaap Rolls — Malai, Afghani, Punjabi, Achaari, Stuffed Chaap Rolls, Paneer Tikka Roll and Mushroom Tikka Roll',
    must: /roll|rolls|chaap roll|tikka roll|wrap/i,
    forbid: /biryani|dal makhni|dal makhani|rogan josh|rara|popcorn|lollipop/i,
    strictRule: 'Focus strictly on Special Chaap Rolls & Tikka Rolls (Malai/Afghani/Punjabi/Achaari/Stuffed Chaap Roll, Paneer Tikka Roll, Mushroom Tikka Roll). Do NOT mention Biryani, Dal Makhni, Rogan Josh, or Fry Popcorn.',
    personas: [
      'a college student near JK Hospital Kolar grabbing a loaded Malai Chaap Roll and Punjabi Chaap Roll on the go, upbeat and casual tone',
      'an evening snacker in Shirdipuram who loved the smoky Paneer Tikka Roll and Afghani Chaap Roll',
    ],
    buyerLines: [
      'You ordered a Malai Chaap Roll and Afghani Chaap Roll.',
      'You tried the Punjabi Chaap Roll and Paneer Tikka Roll here.',
    ],
    openers: [
      'start with grabbing a loaded Malai or Afghani Chaap Roll at Delhi Chaap Darbar',
      'start with how generously stuffed and juicy the chaap rolls were wrapped in soft rumali',
    ],
    middleFlows: [
      'mention the smoky tandoori stuffing, creamy chutney and soft wrap that made the Malai, Afghani or Paneer Tikka Roll super filling',
    ],
    seoKeywords: [
      'best chaap rolls in Shirdipuram Kolar Road',
      'best soya chaap on Kolar Road Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Paneer & Mushroom Tikka': {
    id: 'chip_paneer_mushroom_tikka',
    text: 'smoky Paneer Tikka (Malai, Achaari, Hariyali, Lemon), Chilli Paneer and Mushroom Tikka / Paneer Mushroom Tikka',
    must: /paneer tikka|mushroom tikka|chilli paneer|malai paneer|achaari paneer|hariyali paneer/i,
    forbid: /biryani|dal makhni|dal makhani|rogan josh|popcorn|lollipop|student combo/i,
    strictRule: 'Focus strictly on Paneer & Mushroom Tandoori starters (Paneer Tikka, Malai/Achaari/Hariyali/Lemon Paneer Tikka, Chilli Paneer, Mushroom Tikka, Paneer Mushroom Tikka). Do NOT mention Biryani, Dal Makhni, Rogan Josh, or Student Combo.',
    personas: [
      'a pure-veg starter fan on Kolar Road who ordered Malai Paneer Tikka and Achaari Mushroom Tikka, happy with the soft paneer and smoky char',
    ],
    buyerLines: [
      'You ordered Malai Paneer Tikka and Mushroom Tikka right off the tandoor.',
      'You tried Achaari Paneer Tikka, Chilli Paneer and Paneer Mushroom Tikka.',
    ],
    openers: [
      'start with ordering Paneer Tikka or Mushroom Tikka at Delhi Chaap Darbar',
      'start with how soft the paneer and juicy the mushrooms stayed after tandoor roasting',
    ],
    middleFlows: [
      'highlight the smoky char, balanced marination and fresh mint chutney with Malai Paneer Tikka, Achaari Paneer Tikka and Mushroom Tikka',
    ],
    seoKeywords: [
      'best paneer tikka and mushroom tikka in Kolar Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
      'pure veg North Indian food in JK Town Kolar Rd',
    ],
  },
  'Crispy Chaap Fry': {
    id: 'chip_chaap_fry',
    text: 'crunchy 100% pure-veg Chaap Fry snacks — Soya Chaap Wings, Crispy Soya Chaap, Soya Lollipop, Surmai Chaap, Veg Crispy Leg Piece and Veg Chicken Popcorn',
    must: /crispy|wings|lollipop|popcorn|surmai|leg piece|fry|crunchy/i,
    forbid: /biryani|dal makhni|dal makhani|rogan josh|aloo paratha|paneer paratha/i,
    strictRule: 'Focus strictly on 100% pure-veg Veg Chaap Fry snacks (Soya Chaap Wings, Crispy Soya Chaap, Soya Lollipop, Surmai Chaap, Veg Crispy Leg Piece, Veg Chicken Popcorn). Do NOT mention Biryani, Dal Makhni, Rogan Josh, or Parathas.',
    personas: [
      'friends hanging out at JK Food Corner Kolar Road munching on Crispy Soya Chaap, Soya Lollipop and Veg Chicken Popcorn, lively and excited tone',
    ],
    buyerLines: [
      'You ordered Crispy Soya Chaap, Soya Lollipop and Veg Chicken Popcorn.',
      'You tried Soya Chaap Wings and Veg Crispy Leg Piece with dips.',
    ],
    openers: [
      'start with trying Crispy Soya Chaap, Soya Lollipop or Veg Chicken Popcorn here',
      'start with how super crunchy outside and soft inside the fried soya chaap snacks tasted',
    ],
    middleFlows: [
      'highlight the golden crunch, non-oily fry and fun pure-veg snacking vibe of Soya Chaap Wings, Soya Lollipop and Veg Chicken Popcorn',
    ],
    seoKeywords: [
      'crispy soya chaap and soya lollipop in Bhopal',
      'best soya chaap on Kolar Road Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Mix Chaap Platter': {
    id: 'chip_platter',
    text: 'loaded Spicy+Creamy Mix Chaap Platter and Mega Mix Platter (Malai, Afghani, Punjabi, Masala, Lemon, Stuffed, Paneer & Mushroom)',
    must: /platter|mix chaap|spicy.*creamy|creamy.*spicy|assorted/i,
    forbid: /biryani|dal makhni|dal makhani|aloo paratha|student combo/i,
    strictRule: 'Focus strictly on Mix Chaap Platters (Spicy+Creamy Platter or the Mega Platter combining Malai, Afghani, Punjabi, Masala, Lemon, Stuffed, Paneer & Mushroom). Do NOT mention Biryani, Dal Makhni, Parathas, or Student Combo.',
    personas: [
      'a group of friends at JK Food Corner sharing the Mix Chaap Platter so everyone could taste creamy, spicy, stuffed chaap, paneer and mushroom together',
    ],
    buyerLines: [
      'You shared the Mix Chaap Platter with friends here.',
      'You ordered the Spicy+Creamy Mix Chaap Platter to sample multiple flavours.',
    ],
    openers: [
      'start with ordering the Mix Chaap Platter at Delhi Chaap Darbar in Kolar Bhopal',
      'start with how fun it is to taste creamy, spicy, stuffed chaap, paneer and mushroom in one platter',
    ],
    middleFlows: [
      'mention how generous and value-packed the Mix Chaap Platter is for groups who want to try Malai, Afghani, Punjabi and Paneer/Mushroom together',
    ],
    seoKeywords: [
      'mix chaap platter in Shirdipuram Bhopal',
      'best soya chaap on Kolar Road Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Student Combo': {
    id: 'chip_student_combo',
    text: 'bestselling budget-friendly Student Combo (Amritsari / Punjabi / Veg Mutton Chaap Gravy + 2 Rumali Roti)',
    must: /student combo|combo|rumali|budget|pocket|students/i,
    forbid: /biryani|popcorn|lollipop|aloo paratha|platter/i,
    strictRule: 'Focus strictly on the bestselling Student Combo (Amritsari / Punjabi / Veg Mutton Chaap Gravy served with 2 soft Rumali Rotis). Do NOT mention Biryani, Popcorn, Lollipop, Parathas, or Platter.',
    personas: [
      'a student near JK Hospital Kolar Road who loves the pocket-friendly Student Combo with rich chaap gravy and 2 soft Rumali Rotis, happy and appreciative tone',
    ],
    buyerLines: [
      'You ordered the bestselling Student Combo (Chaap Gravy + 2 Rumali Roti).',
    ],
    openers: [
      'start with ordering the Student Combo at Delhi Chaap Darbar near JK Hospital',
      'start with how filling and pocket-friendly their Chaap Gravy + 2 Rumali Roti Student Combo is',
    ],
    middleFlows: [
      'highlight the generous Amritsari, Punjabi or Veg Mutton Chaap Gravy paired with 2 fresh thin Rumali Rotis that makes a complete satisfying meal on a student budget',
    ],
    seoKeywords: [
      'student combo chaap near JK Hospital Bhopal',
      'budget friendly soya chaap spot in Bhopal 462042',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Paneer Mains & Dal': {
    id: 'chip_paneer_mains',
    text: 'creamy Dal Makhni, Butter Paneer Masala, Kadhai Paneer, Shahi Paneer, Matar Paneer, Paneer Lababdar, Tawa Paneer, Paneer Do Pyaja and Tawa Mushroom Gravy',
    must: /dal makhni|dal makhani|kadhai paneer|shahi paneer|butter paneer|matar paneer|lababdar|tawa paneer|paneer do pyaja|tawa mushroom/i,
    forbid: /biryani|popcorn|lollipop|wings|roll|rolls|student combo/i,
    strictRule: 'Focus strictly on Main Course Paneer Gravies, Tawa Mushroom Gravy and Dal Makhni (may mention pairing with Butter Naan or Lachchha Paratha). Do NOT mention Biryani, Rolls, Popcorn, Lollipop, or Student Combo.',
    personas: [
      'a family dining in Shirdipuram Kolar Rd who ordered Dal Makhni, Kadhai Paneer and Paneer Lababdar with Butter Naan, warm and satisfied tone',
    ],
    buyerLines: [
      'You ordered Dal Makhni, Kadhai Paneer and Butter Paneer Masala with Butter Naan.',
      'You had Shahi Paneer, Paneer Lababdar and Tawa Mushroom Gravy for family dinner.',
    ],
    openers: [
      'start with ordering Dal Makhni and Paneer main course gravies at Delhi Chaap Darbar',
      'start with how rich and comforting their Butter Paneer Masala, Kadhai Paneer and Dal Makhni tasted',
    ],
    middleFlows: [
      'highlight the creamy slow-cooked Dal Makhni and soft paneer in Kadhai Paneer, Shahi Paneer or Paneer Lababdar paired with hot Butter Naan or Lachchha Paratha',
    ],
    seoKeywords: [
      'tandoori paratha and Dal Makhni on Kolar Road',
      'pure veg North Indian food in JK Town Kolar Rd',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Chaap Biryani': {
    id: 'chip_biryani',
    text: 'aromatic 100% pure-veg Veg Chicken Chaap Biryani, Veg Mutton Chaap Biryani and Paneer Masala Biryani',
    must: /biryani|chaap biryani|paneer masala biryani/i,
    forbid: /dal makhni|dal makhani|popcorn|lollipop|aloo paratha|roll|rolls/i,
    strictRule: 'Focus strictly on 100% pure-veg Biryani from the menu (Veg Chicken Chaap Biryani, Veg Mutton Chaap Biryani, Paneer Masala Biryani). Make sure it reads clearly as pure-veg soya chaap/paneer biryani. Do NOT mention Dal Makhni, Rolls, Popcorn, or Parathas.',
    personas: [
      'a pure-veg biryani lover on Kolar Road Bhopal excited by the fragrant Veg Mutton Chaap Biryani and Veg Chicken Chaap Biryani, enthusiastic tone',
    ],
    buyerLines: [
      'You ordered the bestselling Veg Mutton Chaap Biryani and Paneer Masala Biryani.',
      'You tried Veg Chicken Chaap Biryani here.',
    ],
    openers: [
      'start with trying the Veg Chaap Biryani or Paneer Masala Biryani at Delhi Chaap Darbar',
      'start with the fragrant spices and juicy soya chaap pieces in their 100% pure-veg biryani',
    ],
    middleFlows: [
      'highlight how flavourful and filling the Veg Chicken Chaap Biryani, Veg Mutton Chaap Biryani and Paneer Masala Biryani are for pure-veg diners',
    ],
    seoKeywords: [
      'veg chaap biryani on Kolar Road Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
      'best soya chaap on Kolar Road Bhopal',
    ],
  },
  'Rumali & Naan': {
    id: 'chip_breads',
    text: 'thin soft Rumali Roti, Tandoori Butter Roti, Butter Naan and flaky Lachchha Paratha',
    must: /rumali|tandoori roti|naan|butter naan|lachchha|lachha/i,
    forbid: /biryani|popcorn|lollipop|wings/i,
    strictRule: 'Focus strictly on their fresh Breads (Rumali Roti, Tandoori Roti, Tandoori Butter Roti, Plain/Butter Naan, Lachchha Paratha — may briefly mention pairing with chaap or paneer gravy). Do NOT mention Biryani, Popcorn, or Wings.',
    personas: [
      'a diner in Kolar Bhopal who loved how thin and soft the Rumali Roti and crisp the Butter Naan and Lachchha Paratha arrived',
    ],
    buyerLines: [
      'You ordered soft Rumali Roti, Butter Naan and Lachchha Paratha with your gravy.',
    ],
    openers: [
      'start with how fresh and soft the Rumali Roti, Butter Naan and Lachchha Paratha tasted here',
    ],
    middleFlows: [
      'mention how nicely the thin Rumali Roti and flaky Lachchha Paratha complemented the hot gravies without turning chewy',
    ],
    seoKeywords: [
      'best veg gravy and rumali roti in Shirdipuram',
      'Amritsari Chaap Gravy and Rumali Roti in Bhopal',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  'Tandoori Paratha': {
    id: 'chip_paratha',
    text: 'crispy stuffed Tandoori Aloo Paratha, Tandoori Aloo Pyaj Paratha, Tandoori Mix Veg Paratha and Tandoori Paneer Paratha',
    must: /paratha|aloo paratha|aloo pyaj|mix veg paratha|paneer paratha/i,
    forbid: /biryani|popcorn|lollipop|wings|rogan josh/i,
    strictRule: 'Focus strictly on Tandoori Parathas (Tandoori Aloo Paratha, Tandoori Aloo Pyaj Paratha, Tandoori Mix Veg Paratha, Tandoori Paneer Paratha). Do NOT mention Biryani, Popcorn, Wings, or Rogan Josh.',
    personas: [
      'a comfort-food lover on Kolar Road Bhopal who ordered crispy stuffed Tandoori Paneer Paratha and Tandoori Aloo Pyaj Paratha, satisfied and warm tone',
    ],
    buyerLines: [
      'You ordered Tandoori Paneer Paratha and Tandoori Aloo Pyaj Paratha here.',
    ],
    openers: [
      'start with ordering stuffed Tandoori Parathas at Delhi Chaap Darbar on Kolar Road',
      'start with how crisp and generously stuffed the Tandoori Aloo and Paneer Parathas were',
    ],
    middleFlows: [
      'highlight the smoky tandoor crispness and generous spiced stuffing in the Tandoori Aloo Pyaj, Mix Veg and Paneer Parathas',
    ],
    seoKeywords: [
      'tandoori paratha and Dal Makhni on Kolar Road',
      'pure veg North Indian food in JK Town Kolar Rd',
      'Delhi Chaap Darbar Kolar Road Bhopal',
    ],
  },
  '100% Pure Veg': {
    id: 'chip_pure_veg',
    text: '100% pure-veg high-protein Delhi-style soya chaap with authentic taste and pocket-friendly pricing',
    must: /pure veg|100% veg|vegetarian|protein|soya|delhi|budget|affordable|pocket/i,
  },
  'Kolar Road Bhopal': {
    id: 'chip_location',
    text: 'convenient Shop No. 3 at JK Food Corner near JK Hospital, Shirdipuram, Kolar Rd, Bhopal with free delivery up to 2 KM and Zomato/Swiggy',
    must: /bhopal|kolar|shirdipuram|jk hospital|jk food corner|jk town|zomato|swiggy|delivery|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'tandoori_chaap', 'chaap_gravy', 'chaap_rolls',
  'paneer_mushroom_tikka', 'crispy_chaap_fry', 'platter_student_combo',
  'paneer_mains_dal', 'chaap_biryani', 'breads_parathas',
  'pure_veg_protein', 'repeat',
];

// Neutral supporting topics safe to pair with ANY dish chip (never introduces another dish category)
const SUPPORTING_TOPICS = [
  'location', 'pure_veg_protein', 'repeat',
];

// Socio-Economic Class Matrix (Kolar Road, Shirdipuram, Shahpura, JK Hospital students & families)
const PERSONAS = [
  { id: 'kolar_student', cls: 'middle', text: 'a college student near JK Hospital / Shirdipuram Kolar Rd who loves the pocket-friendly Student Combo, Malai Chaap and Chaap Rolls, lively and genuine tone' },
  { id: 'bhopal_veg_family', cls: 'upper', text: 'a pure-vegetarian family from Kolar Road Bhopal ordering Amritsari Chaap Gravy, Dal Makhni, Kadhai Paneer and Rumali Roti for dinner, warm and appreciative tone' },
  { id: 'local_shirdipuram', cls: 'mass', text: 'a local resident from Shirdipuram / Kolar Road Bhopal, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'delhi_chaap_fan', cls: 'upper', text: 'someone who missed authentic Delhi-style smoky Malai Chaap, Afghani Chaap and Veg Rogan Josh in Bhopal and was thrilled to find it at JK Food Corner' },
  { id: 'friends_platter', cls: 'middle', text: 'a group of friends sharing a Mix Chaap Platter, Crispy Soya Chaap, Soya Lollipop and Veg Chaap Biryani, upbeat and casual tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense foodie, few words, says only what tasted good and felt worth the money' },
  { id: 'online_orderer', cls: 'middle', text: 'someone living near JK Town who ordered via free home delivery / Zomato / Swiggy and was happy the food arrived hot and fresh' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like soya chaap, Malai Chaap, Afghani Chaap, Rumali Roti, gravy, roll, pure veg, Kolar Road',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the dish you ordered (Malai Chaap, Afghani Chaap, Amritsari Chaap Gravy, Veg Mutton Chaap Gravy, Chaap Roll, Mix Chaap Platter or Student Combo)',
  'start with visiting Delhi Chaap Darbar at JK Food Corner near JK Hospital on Kolar Road, Bhopal',
  'start with how authentic the 100% pure-veg Delhi-style soya chaap tasted',
  'start with ordering the pocket-friendly Student Combo or Mix Chaap Platter with friends',
  'start with how hot and fresh the order arrived via free delivery or Zomato/Swiggy',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity
const MIDDLE_FLOWS = [
  'mention how smoky, creamy and soft the Malai Chaap, Afghani Chaap, Punjabi Chaap or Stuffed Chaap tasted right off the tandoor',
  'highlight the rich Delhi-style Amritsari Chaap Gravy, Veg Mutton Chaap Gravy or Veg Rogan Josh paired with thin soft Rumali Roti',
  'describe the crunchy Crispy Soya Chaap, Soya Lollipop, Veg Chicken Popcorn or loaded Chaap Rolls ideal for evening cravings',
  'talk about the creamy Dal Makhni, Kadhai Paneer, Veg Chaap Biryani and stuffed Tandoori Parathas that make family dinners complete',
  'focus on the 100% pure-veg high-protein quality, pocket-friendly ₹1–200 range and convenient JK Food Corner Kolar Road spot',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Delhi Chaap Darbar team',
  'end by saying you would recommend Delhi Chaap Darbar to all chaap lovers on Kolar Road Bhopal',
  'end by saying you will definitely visit or order again soon',
  'end with a short plain remark about leaving full and happy',
  'end with one line about it being a top pure-veg soya chaap spot near JK Hospital',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered Malai Chaap, Afghani Chaap and a Punjabi Chaap Roll.',
  'You had Amritsari Chaap Gravy and Veg Mutton Chaap Gravy with soft Rumali Roti.',
  'You shared the Mix Chaap Platter and Crispy Soya Chaap with friends.',
  'You tried the Student Combo and Veg Mutton Chaap Biryani near JK Hospital.',
  'You ordered Dal Makhni, Kadhai Paneer and Tandoori Paneer Paratha for dinner.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the smoky Malai Chaap and soft Rumali Roti at Delhi Chaap Darbar on Kolar Road.',
    'Stopped at JK Food Corner near JK Hospital for Afghani Chaap, Amritsari Chaap Gravy and a Malai Chaap Roll, genuine Delhi-style pure-veg taste and super pocket-friendly.',
    'Visited Delhi Chaap Darbar in Shirdipuram on Kolar Road with friends and was genuinely impressed by the variety of 100% pure-veg soya chaap. We shared the Mix Chaap Platter along with Veg Mutton Chaap Gravy, thin Rumali Rotis and a Veg Chaap Biryani. Every skewer had that smoky tandoor aroma, the soya chaap stayed soft and juicy inside, and the Student Combo pricing is super friendly for regulars near JK Hospital.',
  ],
  HINGLISH: [
    'kolar road bhopal me malai chaap aur rumali roti ka taste ekdum delhi style mila.',
    'jk hospital ke paas Delhi Chaap Darbar par Afghani Chaap, Amritsari Chaap Gravy aur Malai Chaap Roll khaya, pure veg me itna badhiya taste aur budget friendly rate kamaal hai.',
    'shirdipuram kolar road par friends ke saath JK Food Corner me Delhi Chaap Darbar gaye the aur 100% pure veg soya chaap ki itni badi variety dekh kar maza aa gaya. Humne Mix Chaap Platter, Veg Mutton Chaap Gravy, garam Rumali Roti aur Crispy Soya Chaap try kiya. Tandoor ka smoky flavour aur soft high-protein chaap dono zabardast the, students aur families dono ke liye mast jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the chaap/dishes ordered, smoky flavour, portions and pocket-friendly value.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full food experience at JK Food Corner Kolar Road from the dishes tried to taste, portions and quick service.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt food story covering visiting Shirdipuram Kolar Road, exact pure-veg soya chaap/paneer items ordered, Delhi-style taste, portions and overall vibe.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'garam', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'delhi', 'chaap', 'darbar', 'soya', 'kolar', 'road', 'bhopal', 'shirdipuram',
  'jk', 'hospital', 'food', 'corner', 'pure', 'veg', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Menu-Locked + Length-Aware) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Delhi Chaap Darbar').slice(0, 120);
  const category = String(body.category || '100% PURE VEG SOYA CHAAP & NORTH INDIAN RESTAURANT ON KOLAR RD, BHOPAL').slice(0, 200);
  const description = String(
    body.description ||
      '100% Pure Veg high-protein soya chaap and North Indian restaurant at Shop No. 3, JK Food Corner, Near JK Hospital, J.K Town Rd, Shirdipuram, Kolar Rd, Bhopal, MP 462042, serving Malai/Afghani/Punjabi/Stuffed/Chatkara/Jagga Daku Chaap, Amritsari & Veg Mutton Chaap Gravy, Veg Rogan Josh, Chaap Rolls, Paneer & Mushroom Tikka, Crispy Soya Chaap, Soya Lollipop, Mix Chaap Platters, Student Combo, Dal Makhni, Paneer Mains, Veg Chaap Biryani, Rumali Roti, Butter Naan and Tandoori Parathas.'
  ).slice(0, 600);
  const city = String(body.city || 'Kolar Road, Bhopal, Madhya Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isDishChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isDishChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isDishChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isDishChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isDishChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isDishChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isDishChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isDishChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Bhopal / MP foodie on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Dish/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You ate at or ordered from this ${SHOP_WORD} for ${isDishChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isDishChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Delhi Chaap Darbar" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human foodie praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- 100% PURE VEG SOYA CHAAP ACCURACY: Delhi Chaap Darbar is 100% PURE VEGETARIAN (even mock-meat names like "Veg Mutton Chaap Gravy", "Veg Rogan Josh", "Veg Chicken Chaap Biryani", "Soya Chaap Wings" and "Veg Chicken Popcorn" are 100% pure-veg soya chaap!). NEVER claim real non-veg meat, pizza, burger, dosa, or pasta.
- No fake facts: no other restaurant names, no exact rupee menu prices (like ₹149 or ₹240), no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Delhi Chaap Darbar'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated dish.' };
    if (/\b(pizza|burger|dosa|pasta|sushi|momos)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned non-menu item.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
