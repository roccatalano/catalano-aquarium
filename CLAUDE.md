# Catalano Aquarium: notes for Claude sessions

## What this is
A family website for a 580 L fancy goldfish tank (Minjiang MJ4-LC1800AW-9A, 175 x 60 x 78 cm, about 23°C, set up December 2026). A QR code on the tank opens the site. Visitors see the tank in 3D, tap a fish to meet it, and will be able to name fish, add photos and identify a fish from a photo.

The owner is not a developer. Explain steps in plain language, give exact clicks for dashboard work, and never ask for passwords or API keys in chat. Secrets go into Cloudflare or GitHub settings pages only.

## Where things live
- `public/` is the website. Cloudflare serves it as is; there is no build step.
- `src/index.js` is the backend Worker: `/api/fish`, `/api/claims`, `/api/photos`, `/api/photo/<id>`, `/api/skin/<id>`, `/api/identify` and `/api/admin/*`. It creates its own tables on first run.
- `public/admin.html` is the family's admin page, at `/admin`.
- `wrangler.jsonc` holds the Cloudflare settings (site folder, database, domains).
- `public/index.html` is the 3D tank: three.js r128 from cdnjs plus OrbitControls from jsDelivr.
- `public/fish.js` builds the fish models and is shared by the tank and the model editor: `KINDS` (one base model per fish id), `SHAPE` (the per-fish dials), `buildFish(base, shape, skinUrl)` and `bend`.
- `public/wiki.js` holds the "About this variety" articles shown on each fish's card (`WIKI`, keyed by variety; `VARIETY` maps fish id to variety; `STORY` is the shared goldfish history). Text is written for the site in plain words, with a sources line. Add an article when a new variety arrives.
- `public/model.html` is the fish model editor at `/model`, linked from admin. It needs the admin sign-in.
- `public/body.jpg` (calico), `pearl.jpg`, `red.jpg`, `peach.jpg`, `celestial.jpg` are fish skin textures. `public/img/` holds card photos.
- `docs/PLAN.md` is the plan and current status. Update it when a step is finished.

## Hosting decisions (settled)
- Domain: thecatalanoaquarium.com, bought through Cloudflare.
- Site: one Cloudflare Worker named `catalano-aquarium` with static assets, connected to this repo. Pushes to `main` deploy with `npx wrangler deploy`.
- Backend: the same Worker. D1 database `catalano-aquarium` (binding `DB`) for fish, naming requests and photo records. R2 bucket `catalano-aquarium-photos` (binding `PHOTOS`) holds the photo files.
- Cost guard: the owner wants to stay inside free tiers. Photo limits are constants at the top of `src/index.js` (2,000 photos total, 1.2 MB each). Do not raise them without asking.
- Secrets, both set in the Cloudflare dashboard: `ADMIN_PASSWORD` (admin sessions are a signed cookie derived from it) and `GEMINI_API_KEY`.
- Snap-and-identify: `POST /api/identify` takes a JPEG and asks Google Gemini (free tier) which fish it shows, using the descriptions in `SPOT` in `src/index.js`. The photo is not stored unless the visitor then taps "Add this photo to its gallery", which sends it through the normal `/api/photos` approval queue. Models are listed in `GEMINI_MODELS`; the Google project has no billing and must stay that way. Daily caps are constants beside it. Add a `SPOT` entry whenever a fish is added.
- Everything visitors submit (names, photos) goes to a pending queue that the family approves on a password-protected admin page.

## How the 3D tank works
- One unit is 10 cm. Tank constants `TW`, `TH`, `TD`, `WL` are at the top of the script.
- Fish are built by `buildFish()` in `fish.js` from a base in `KINDS`: body profile curves (`HY`, `HZ`, `CY`), fin colours, tail length, and a skin image projected from the side (u runs tail to nose, v runs belly to back).
- Each fish can carry its own model on top of its base: `shape` (ten multipliers such as depth, tail, dorsal; 1 means unchanged) and its own skin image, stored in the `fish` table (`shape`, `skin_v`) and R2 (`skins/<id>.jpg`, served at `/api/skin/<id>?v=<skin_v>`). The tank builds every fish from its base first, then `remodel()` swaps in the saved shape and skin when `/api/fish` answers.
- The owner's wish: every fish individual, not one shape per variety. The editor flow is: pick a fish, "Start from a photo" (`/api/admin/measure` asks Gemini for the body box, facing, tail tip and dorsal top; the browser crops the skin and sets depth, tail and back-fin dials), then sliders, then save. The keys in `SHAPE` (fish.js) and `SHAPE_KEYS` (src/index.js) must match.
- Layout: on an upright phone (`orientation:portrait` and under 700px wide) the tank sits in `#view` across the top and `#panel` underneath holds the fish list and the selected fish's card. On wider screens the tank fills the screen and the list and card overlay it.
- Zooming in on the whole-tank view (camera closer than 82% of the home distance) adds `zoomed` to `#app`: the list slides away and the caption fades and, on an upright phone, `#view` animates to full height (the render loop resizes the canvas each frame while it moves). The owner wants this transition smooth, never an instant jump. Zooming back out, tapping a fish, or the "Show the whole tank" button ends it.
- The name "THE CATALANO AQUARIUM" is drawn onto the front of the hood (`drawPlate`), left side, level with the clock. The HTML caption therefore shows only the hint line on every screen size; its `h1` is kept for screen readers but not shown.
- Phone polish rules: panel content changes go through `swapPanel()` (a short fade), new messages and forms ease in with the `pop` animation, every button has a pressed and a disabled state, and inputs are 16px so an iPhone does not zoom the page. On an upright phone the card closes with the "All the fish" back button; the round × is for wide screens.
- The tank keeper's guide (`#keeper`, opened by `openKeeper()` from the link under the fish list) is static HTML in `public/index.html`: good additions and a do-not-add list for a fancy goldfish tank.
- `school` is the list of live fish. Each has `pos`, `yaw`, `pitch`, and display fields (`id`, `look`, `kind`, `name`, `by`, `photo`).
- Names load from `/api/fish`. A visitor's name goes to `/api/claims` and waits as pending until approved at `/admin`.
- Gallery photos load from `/api/photos`. A visitor's photo is shrunk in the browser, posted to `/api/photos` as a JPEG body with `x-fish` and `x-by` headers, and waits as pending until approved at `/admin`.
- "Steve Gills" on the calico is a placeholder name seeded in the database, shown with a "Placeholder name" badge while it has no "named by". Remove it at `/admin` to open that fish for naming.
- To test locally: put `ADMIN_PASSWORD=...` in `.dev.vars` (not committed) and run `npx wrangler dev`.

## The fish (5 so far, bought 5 Dec 2026)
| id | Variety | Look | In 3D tank |
|---|---|---|---|
| calico | Fantail | Black, orange and white | Yes, skinned from a photo |
| pearl | Pearlscale | White with orange patches | Yes, skinned from a video frame (head is filled in plain) |
| red | Fantail | Solid red-orange | Yes, rough skin from a small photo cutout |
| peach | Pearlscale | Pale peach | Yes, rough skin from a small photo cutout |
| celestial | Celestial eye | Slim orange, no dorsal fin | Yes, rough skin; no dorsal fin (`dorsalH: 0`), upturned eyes (`eyeUp`) |

Which fish is which variety was judged from photos and is unconfirmed, especially the solid red one.

## Care facts worth keeping
- Fancy goldfish only. A rough stocking guide is 12 to 14 adults for 580 L, so the family's idea of 20 to 30 fish is too many.
- Do not add: single-tail goldfish, koi, tropical fish, fin nippers, cichlids, common plecos, yabbies, small shrimp, axolotls, turtles.

## Working style the owner likes
- Short, plain updates. Try things and show them. Be honest about what is rough.
- Mobile first: most visitors arrive from a phone via the QR code.
