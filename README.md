# YUMVAGUSENGA Patrick: Profile Website

React (Vite) on the front, Node.js (Express) on the back, MySQL for the database.
It has a public profile, an admin panel to edit everything, SMS OTP for password reset (and optional two-step login), an app-style phone layout and SEO.

```
patrick-portfolio/
├── frontend/   React website and admin panel
├── backend/    Node.js API + MySQL (also serves the built website)
└── shared/     Settings and translations used by both
```

## New in this version (design v3)
- **New look, light and dark**: editorial serif headings (Newsreader), cool paper background in light mode, deep navy in dark mode. Dark mode was rebuilt so every text colour switches correctly.
- **Home hero shows your profile photo** (Admin → Profile → Profile photo) with the Future Innovatech badge and "Available for work", instead of the sliding systems card. Your big headline is in Admin → Profile → *Big headline*.
- **New pages**: Awards & education (`/awards`), Writing (`/writing`, each article at `/writing/your-link`), Acknowledgements (`/acknowledgements`), Work with me (`/work-with-me`; the old `/contact` link still works).
- **New admin menus**:
  - *Writing*: articles with series, date, cover image and "Start here" (up to 3).
  - *Awards & education*: graduations (A1 Advanced Diploma, A0 BTech…), awards and certificates. Upload **many photos at once**; the first photo is the cover. Visitors open them in a photo viewer.
  - *Acknowledgements*: people in three groups (Built with, Mentorship and guidance, Recognition), each with a short note and a longer "Read more" story.
  - *Worked with*: companies and organisations, with their logos.
- **New login pages**: split screen with your photo, SMS code in six boxes (paste works, sends itself when complete), a 60-second resend timer, and a password reset in steps with a strength meter.
- **Share bar** (LinkedIn, WhatsApp, X, Facebook, Email, Copy link) on articles and Acknowledgements.
- **Contact form**: still saves messages to Admin → Messages, and can now also open the message in the visitor's own email app or copy it.
- On phones the bottom bar is Home, Work, Awards, Writing and **More** (all pages, languages and light/dark).

Existing databases are upgraded automatically on the next start (new tables and columns are added; nothing you edited is changed).

## 1. Requirements
- Node.js 18 or newer
- MySQL 5.7+ / 8 (MariaDB 10.4+ also works)

## 2. Create the database
```sql
CREATE DATABASE patrick_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
You only create the empty database. The **tables and all starting content are created automatically** the first time the server starts.

## 3. Set up and run
```bash
# Backend
cd backend
cp .env.example .env        # then set MySQL, Cloudinary, JWT_SECRET, and first-admin details
npm install
npm start                   # http://localhost:5000

# Frontend (in a second terminal)
cd frontend
npm install
npm run build               # the server now serves the site at http://localhost:5000
```
For development with live reload, run `npm run dev` from the project root. This starts both the backend API on port 5000 and the frontend on http://localhost:5173; API requests are proxied to the backend. Make sure MySQL and Cloudinary are configured in `backend/.env` first. To start either service by itself, run `npm --prefix backend run dev` or `npm --prefix frontend run dev` from the project root.

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `backend/.env` to store new admin image uploads in Cloudinary. Keep the API secret private and never commit `.env`.

## 4. Admin panel
Open **/admin/login**, or press **Login** in the top bar of the website (on phones it is the arrow icon next to the moon). The footer also has an **Admin login** link. When you are signed in, the button says **Dashboard**.

| | |
|---|---|
Set the initial admin email and password in `backend/.env` before starting with an empty database. Passwords are stored as bcrypt hashes.
**Change it after your first login** at Admin → Security.

In the admin you can edit: profile text and photo, the home page, your work (with categories), your story, journey timeline and mentors, company (CEO, Future Innovatech Ltd, link), services, skills, colours and fonts, and read messages sent from the contact form.

### Work categories (Admin → Work)
The Work page has one tab per category. It starts with **Web & systems** and **Graphic design**.
- **Add** a category (for example *Mobile apps* or *Videos*) and choose its type: *Live sites & systems* (cards open a details view; the live link and screenshot are optional) or *Picture gallery* (posters, logos, photos).
- For each system card, leave **Live link** empty or turn off **Allow live link button** to prevent visitors opening the external site. Clicking the card still shows its details.
- **Eye button**: switch a category off or on without deleting it. Items inside can also be hidden one by one.
- **Arrows**: change the order of categories and items.
- Open a category on the left to add, edit or move its items. A tab with no visible items is not shown on the website.
- Deleting a category also deletes the items inside it.

### Home page (Admin → Home page)
The home page now shows much more, like a full profile: numbers strip, selected work (with the category tabs), services, story and journey, tools and technologies, mentors, company and a contact form.
- Switch each section on or off and move it up or down.
- Press **Heading** to write your own title and short text for a section (leave empty to use the standard text in all 4 languages).
- Edit the **numbers strip**: `{projects}`, `{designs}`, `{services}` and `{skills}` are counted automatically.
- Choose how many work items and services show on the home page.

## 5. SMS OTP codes
- **Forgot password**: sends a 6-digit code to the account phone saved in Admin → Security before a new password can be set.
- **Two-step login**: `OTP_ON_LOGIN=true` requires an SMS code after the password. It is enabled in the example configuration; set a phone number on the admin account first.
- Codes expire after 10 minutes, are stored hashed, and lock after 5 wrong tries.

**Until your SMS API is added**, `SMS_PROVIDER=console` prints each code in the server log. While `NODE_ENV` is not `production`, the code is also shown on screen so you can test.

**To connect your SMS provider**, fill these in `backend/.env`, then set `SMS_PROVIDER=http` and restart the backend. Login and password-reset codes use the same provider:
```
SMS_API_URL=
SMS_METHOD=POST
SMS_AUTH_HEADER_NAME=Authorization
SMS_AUTH_HEADER_VALUE=
SMS_SENDER=PATRICK
SMS_BODY_TEMPLATE={"to":"{{to}}","text":"{{message}}","sender":"{{sender}}"}
```
Set the endpoint, authentication header/value, and body fields required by your provider. The body template supports `{{to}}`, `{{message}}`, and `{{sender}}`; see `backend/src/lib/sms.js`.

## 6. Contact form email notifications
Contact form messages are saved in the admin dashboard and sent as email notifications through Resend. Verify `futureinnovatech.rw` with Resend, then set `RESEND_API_KEY` privately in `backend/.env`; never commit the API key. The sender is `no-reply@futureinnovatech.rw`, and notifications go to the company email configured in Admin → Profile (falling back to the profile email). If sending fails, the message remains saved and the backend logs the notification error.

## 7. Going live (VPS or cPanel with Node.js)
1. Upload the project, run `npm install` in `backend` and `npm install && npm run build` in `frontend`.
2. In `backend/.env` set `NODE_ENV=production`, your real `SITE_URL` (e.g. `https://patrick.futureinnovatech.rw`), MySQL details and a long random `JWT_SECRET`.
3. Start with `npm start` (or keep it running with `pm2 start src/index.js --name portfolio`).
4. Point your domain to port 5000 (Nginx/Apache reverse proxy) and turn on HTTPS.

New admin uploads are stored in Cloudinary. Existing images saved in `backend/uploads/` continue to be served locally, so keep that folder when you update the site.

### Bring the content you made on your computer to the host
1. On your computer (with your local database running), run `npm run db:export` in the project folder. This saves everything in the database (profile, photos' links, work, articles, awards, appearance, messages and your admin login) to `backend/data/snapshot.json`.
2. Upload the project **including `backend/data/snapshot.json` and `backend/uploads/`** (the photos themselves are in `uploads`).
3. On the host, create the empty database, fill in `backend/.env` including the Cloudinary credentials, then run `npm run migrate`. It creates the tables and loads your snapshot, so the site shows exactly your data. Then start the server.

Running `npm run migrate` again with the same snapshot changes nothing, so edits you make later on the host are safe. When you export a new snapshot and upload it, `migrate` replaces the host's content with it. To load the same snapshot again on purpose: `npm run migrate -- --force`.
`snapshot.json` contains your messages and your (hashed) admin password: do not publish it in a public repository.

## 8. Speed & Google (SEO)
- Content shows instantly from a built-in copy, then updates from MySQL. Repeat visits load from the phone's cache.
- The admin code loads only on admin pages, so visitors download less.
- Title, description, Open Graph (WhatsApp/Facebook preview image), and Google structured data (Person + Organization: Future Innovatech Ltd) are included.
- `/sitemap.xml` and `/robots.txt` are generated automatically from `SITE_URL`.
- After going live, add the site in **Google Search Console** and submit `https://YOUR-DOMAIN/sitemap.xml`.
- On phones, visitors can "Add to Home screen" and it opens like an app.

## 9. Languages (English, Kinyarwanda, Français, Kiswahili)
- Visitors pick a language from the globe button at the top. The site also opens in the visitor's phone/computer language when it is one of these four, and remembers the choice.
- A link can open a language directly: `https://YOUR-DOMAIN/?lang=rw` (or `fr`, `sw`, `en`).
- **Website words** (menus, buttons, form) are in `frontend/src/i18n/ui.js`.
- **Your content** (profile, story, services, projects, designs, journey, mentors) is translated in the database. In the admin, open any item and use the **English / Kinyarwanda / Français / Kiswahili** tabs. A green dot means that language is filled in; an empty field shows the English text on the website.
- The starting translations are in `shared/content-i18n.js`. On first start the server copies them into the database (and adds them to an existing database automatically).
- Please have a native speaker read the Kinyarwanda and Kiswahili texts before going live.
- Note: the `shared/` folder must be uploaded together with `frontend/` and `backend/`.

## 9. Appearance (Admin → Appearance)
Change the look of the whole website without touching code:
- **Brand colour**: pick a preset (Future Innovatech cyan is the default) or any colour. Every shade (buttons, links, highlights, dark mode) is made from it, and the text on it switches between dark and white automatically.
- **Home card background** in light mode (brand colour, navy or light tint) and the **dark mode background** (navy, charcoal or black).
- **Corners** (rounded, soft, sharp), **heading font** (Plus Jakarta Sans by default, Sora, Manrope, Instrument Sans or the device font), **text font** (Inter by default) and **text size** (small, normal, large).
- **What visitors see first**: light, dark or follow the device; the default language; and the **opening screen** that shows your profile photo while the website opens (turn it off if you prefer). Your profile photo is also the browser tab icon unless you upload a separate favicon in Profile.
- **Share buttons** (under articles and on Acknowledgements): hide the whole bar, switch each button (LinkedIn, WhatsApp, X, Facebook, Telegram, Email, Copy link) on or off, and add your own buttons with a name and a link. In the link, `{url}` becomes the page address and `{title}` the page title.
- **Other parts**: the Dashboard shortcut (shown only to signed-in admins), mentors and company card on the About page, and the bottom call-to-action band. Open the admin login directly at `/admin/login`.
The page shows a live preview; nothing changes for visitors until you press **Save appearance**. "Future Innovatech default" puts everything back.
The server paints the saved look before the page loads, so visitors never see the wrong colour flash.
- **Floating badges** (home page): up to 4 small badges around the systems card, each with an icon and short text. On phones they show as a row under the buttons.
- **Floating contact button**: a round button on every page that opens WhatsApp, call or email. Choose the side and which options show, or turn it off.
