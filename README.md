# Wedding Invitation — Nikkah Card

## Quick start
Open `index.html` in a browser. No server needed for local preview.
For WhatsApp RSVP + audio autoplay, serve over HTTPS (see **Hosting** below).

## Editing the invitation

All text, timings, and layout options live at the **top of `script.js`**
inside the `CONFIG` object. Never edit anything below the `END CONFIG` line.

### Names & families
```js
brideNameUr:   'سدرہ',
groomNameUr:   'محمد',
brideFatherUr: 'ندیم',
brideMotherUr: 'عظمیٰ',
groomFatherUr: 'باقر',
groomMotherUr: 'جبین',
```

### Date & venue
```js
dateUr:    'ہفتہ، ۲۳ جنوری ۲۰۲۷',
dateEn:    'Saturday, 23 January 2027',
timeText:  'سہ پہر ۳ بجے  ·  3:00 PM',
venueName: 'گرین ویلی لان، لاہور',   // fill in
mapsUrl:   'https://maps.app.goo.gl/XXX', // paste your link
```

### WhatsApp RSVP
```js
whatsappNumber: '923001234567',  // country code, no + or spaces
```
When set, the RSVP form opens WhatsApp with a pre-filled message.

### Dress code swatches
Add/remove colour objects:
```js
DRESS_SWATCHES: [
  { color: '#D4B0C8', label: 'گلابی' },
  ...
]
```

### Overlays over TV / sign
```js
overlayTvText:   true,  // show 'نکاح مبارک' text over TV screen
overlaySignText: true,  // show text over sign area in nikah photo
```
Adjust the rectangles:
```js
SCREEN_RECT: { left: '10%', top: '8%',  w: '80%', h: '72%' },
SIGN_RECT:   { left: '30%', top: '20%', w: '40%', h: '15%' },
```

### Camera pan calibration
Use `?debug=1` (see below) to find the right X values, then update:
```js
GROOM_X:   0.23,
CURTAIN_X: 0.49,
BRIDE_X:   0.75,
```

---

## Swapping images

Replace any of these files (keep the same filename):

| File | Scene | Notes |
|------|-------|-------|
| `tv-static-a.jpeg` / `tv-static-b.jpeg` | 1 — TV off | Two alternating frames for flicker |
| `tv-on-a.jpeg` / `tv-on-b.jpeg` | 2 — TV on | Two alternating frames |
| `nikah-a.jpeg` / `nikah-b.jpeg` | 3 — Garden pan | Wide panoramic photos work best |
| `card-bg.png` | 4 — Card | Floral/pattern background, shown at low opacity |

Recommended: convert to WebP for faster loading:
```sh
cwebp -q 82 nikah-a.jpeg -o nikah-a.webp
```
Then update the `src` attributes in `index.html`.

---

## Swapping audio

| File | Use |
|------|-----|
| `music.mp3` | Background music (loops in scene 2+) |
| `click.mp3` | TV click sound when tapped |
| `static.mp3` | TV static (plays in scene 1) |

---

## Debug mode

Add `?debug=1` to the URL:
- Coloured outlines over hotspot tap zones
- Scene jump buttons (S1–S4)
- Camera X display + ◀ ▶ nudge buttons (use to find correct pan positions)

---

## RSVP backend

**Option A — Formspree** (free, 50 submissions/month):
1. Create account at formspree.io
2. Create a form, copy the endpoint URL
3. Set `RSVP_ENDPOINT: 'https://formspree.io/f/XXXXXX'`

**Option B — Netlify Forms** (free with Netlify hosting):
1. Add `data-netlify="true"` to `<form id="rsvp-form">` in `index.html`
2. Leave `RSVP_ENDPOINT: ''`
3. Deploy to Netlify — form submissions appear in the dashboard

**Option C — WhatsApp only**:
Leave `RSVP_ENDPOINT: ''` and set `whatsappNumber`. The form opens WhatsApp.

---

## Hosting (free options)

### Netlify Drop (fastest — no account needed)
1. Go to netlify.com/drop
2. Drag the entire `card/` folder onto the page
3. Get a live HTTPS URL instantly

### Cloudflare Pages
1. Push folder to a GitHub repo
2. Connect at pages.cloudflare.com
3. Set build command to empty, output directory to `/`

### GitHub Pages
1. Push to a repo → Settings → Pages → Deploy from branch `main`
2. URL: `https://yourusername.github.io/card/`

---

## Performance tips
- Convert JPEGs to WebP (`cwebp -q 82 file.jpeg -o file.webp`) — saves ~50%
- Compress the music MP3 to 128kbps if it's large
- Total asset target: under 6 MB
