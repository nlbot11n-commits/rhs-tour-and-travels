# RHS TOUR AND TRAVELS website

A responsive, mobile-first static website starter for RHS TOUR AND TRAVELS.

## Preview locally
Open `index.html` in a browser. Internet access is needed for Google Fonts and the remote destination photos.

## Important before publishing
1. Open `app.js`.
2. Set `RHS_WHATSAPP_NUMBER` to the business WhatsApp number in international format, digits only (Bangladesh example: `8801XXXXXXXXX`).
3. Set `RHS_FACEBOOK_URL` to the official Facebook page URL. Add the link to the Facebook contact area in `index.html` if desired.
4. Verify all package prices, trip dates, inclusions, exclusions, and photos. The current package descriptions are starter content based on the tour names/prices discussed; they are not a confirmed itinerary.
5. Replace the sample photos with RHS-owned or properly licensed travel photos.

## Booking behaviour and limitations
The booking form creates a reference number and opens WhatsApp with the enquiry details. It does **not** provide a confirmed reservation, collect payment, or send a receipt. Browser local storage is only a local convenience and is not a shared booking database. A production booking system needs a backend/database, server-side validation, protected admin login, and a verified payment provider integration. Do not treat a WhatsApp message or generated reference as proof of payment or confirmed booking.

## Free static hosting
You can deploy this folder to a static host such as GitHub Pages, Netlify, or Cloudflare Pages. Upload the folder contents (including `index.html`, `styles.css`, and `app.js`) as the site root. A custom domain can be connected later.
