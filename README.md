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


## Contact details configured in this update
- WhatsApp: 01353895907 (configured as +8801353895907 for WhatsApp links)
- Facebook: https://www.facebook.com/share/19zwvpPRVj/
- Business phone: 01826593290
- Email: rhsgaming87@gmail.com
- Footer credit: Developed by RIFAT HASAN SRIJON

The booking form remains an enquiry workflow: it opens WhatsApp with the customer's details. RHS staff must confirm availability and booking. It does not itself take payment or create a shared booking database.


## Admin dashboard + shared booking database (Cloudflare)

This version adds:
- Public booking submissions saved to Cloudflare D1 (shared database).
- Private admin login at `/admin.html`.
- Booking list, counts, and pending/confirmed/cancelled status updates.
- Admin email configured as `Nlbot11n@gmail.com`.

### Important deployment note
This is a Cloudflare Workers project with static assets and a D1 binding. It is not ready to deploy until you create the D1 database, replace the database ID in `wrangler.toml`, and set the three Worker secrets. Do not publish the admin password in this folder or send it in chat.

### Setup (Cloudflare dashboard)
1. In Cloudflare, open **Workers & Pages** and create a **D1 database** named `rhs-tour-bookings`.
2. Copy its database ID into `wrangler.toml`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
3. In the Worker settings, add these secrets:
   - `ADMIN_EMAIL` = `Nlbot11n@gmail.com`
   - `ADMIN_PASSWORD` = create a strong, unique password privately in Cloudflare
   - `SESSION_SECRET` = a long random secret (at least 32 random characters)
4. Install Wrangler on a computer with Node.js, open a terminal in this project folder, and run:
   - `npx wrangler d1 migrations apply rhs-tour-bookings --remote`
   - `npx wrangler deploy`
5. Open your Worker URL followed by `/admin.html` and sign in.

### Before using this on a live business website
- Test a sample booking from a second device and confirm it appears in the admin dashboard.
- Use a strong unique admin password and keep Cloudflare account access protected with two-factor authentication.
- This starter does not include email notifications, payment processing, package editing, staff accounts, or automated abuse/rate limiting. Booking statuses are internal tracking only. A confirmed status is an action by RHS staff, not proof of payment.
- The existing package prices and itinerary text still need to be verified by RHS before publishing.
