# Interface Design

How the website and the phone app look and behave. The technical structure is in [architecture.md](architecture.md).

## Interface design

| Part | Content |
| --- | --- |
| Landing page | What the app does, official fraud figures, how it works, scams it knows and languages. It has one button, which opens the dashboard |
| Dashboard | Sidebar on a computer, bottom bar and “More” menu on a tablet. Fifteen pages in five groups |
| Phone app | Below 768 px. First screen with the name and one button, a simple home, a tab bar with Check in the middle, and a “More” page. No charts and no 3D |

- **Colour:** soft emerald, lime and aqua blends behind dark green text. Red is kept for danger and amber for caution. Users can change to Ocean, Plum or Night in Settings.
- **Type:** Bricolage Grotesque for headings and DM Sans for reading. Both have their own ₹ sign. The Anek family covers nine Indian scripts. Urdu uses the device’s own font.
- **Finance visuals:** the landing page shows an example account. Payment requests arrive, scams are held, and a red line shows where the balance would have gone. The dashboard uses a result ring, bar charts and a table of recent checks.
- **Motion:** used to explain. Moving parts can be paused and stop when the device asks for reduced motion.
- **3D:** on the website only, `src/three/shieldScene.js` draws the shield, its field, ₹ coins and payment requests with three.js. Scams bounce off and a normal bill passes. It loads after the page, stops when it is off screen, shows one still picture for reduced motion, and a flat shield where 3D is not available.
- **Phone:** `src/device.js` decides between the website and the phone app. The phone app never downloads the 3D library, the landing page or the website dashboard.
- **Language:** chosen in Settings.

## Languages

1. Verdict headings, summaries and safety steps are written into the app for all 13 languages, so they work without AI.
2. All other text is sent once to `POST /api/translate`. Gemini’s lighter model translates it, and the result is kept in SQLite and in the browser.
3. A translation that loses a number, a web address or a placeholder is rejected, and the English sentence stays.

## Phone and install

`START-PHONE.bat` opens the server to the home network and `GET /api/phone` returns its address as a QR code. The app has a manifest and a service worker, so browsers can install it on `localhost` or an `https` address. Phones block the live camera, microphone and full install on a plain `http` address.

## Official fraud figures

The yearly figures are kept in `frontend/src/official.js` with links to the government releases. They are entered by hand, because no free live feed of these figures was found. Update the file when the Ministry of Home Affairs publishes new ones.
