/* =====================================================================
   ROOT LAYOUT — Delhi Chaap Darbar (Kolar Road, Bhopal, Madhya Pradesh)
   100% Pure Veg · The King of Soya Chaap · Tandoori, Gravy, Rolls & Platters
   ===================================================================== */

export const metadata = {
  title: "Delhi Chaap Darbar | AI Review Generator",
  description:
    "Share your experience with Delhi Chaap Darbar at Shop No. 3, JK Food Corner, Near JK Hospital, J.K Town Rd, Shirdipuram, Kolar Rd, Bhopal, MP — 100% pure-veg Malai & Afghani Chaap, Amritsari & Veg Mutton Chaap Gravy, Chaap Rolls, Paneer & Mushroom Tikka, Crispy Chaap Fry, Mix Chaap Platter, Student Combo, Chaap Biryani and Rumali Roti.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#871019",
        }}
      >
        {children}
      </body>
    </html>
  );
}
