# Plan and status

## Phase 1: Accounts — done
- [x] GitHub repository `roccatalano/catalano-aquarium`
- [x] GitHub connected to Claude
- [x] Cloudflare account
- [x] Domain `thecatalanoaquarium.com` bought through Cloudflare

## Phase 2: Move the site
- [x] 3D tank moved into `public/`
- [x] Notes (`CLAUDE.md`) and this plan written
- [x] Cloudflare Worker `catalano-aquarium` connected to this repository (deploys with `npx wrangler deploy`, settings in `wrangler.jsonc`)
- [x] `thecatalanoaquarium.com` and `www` attached
- [x] Checked on a phone

## Phase 3: Backend
- [x] Worker (`src/index.js`) for names and admin actions
- [x] Worker routes for photos
- [x] D1 database: fish, names, pending approvals (created automatically on deploy)
- [x] R2 bucket `catalano-aquarium-photos` for gallery photos (created automatically on deploy; R2 switched on in the account)
- [x] Admin password set as a Cloudflare secret named `ADMIN_PASSWORD`
- [x] Admin page (`/admin`): approve or reject names, remove a name
- [x] Admin page: approve, reject and delete photos
- [x] Fish models editor (`/model`): start from a photo, fine-tune with sliders, save a per-fish shape and skin
- [ ] Fish models: "start from a photo" confirmed working on the live site (it needs the real Gemini key)
- [ ] Admin page: add, edit and remove fish

## Phase 4: Fish
- [ ] Videos of the four remaining fish, plus head and whole body of the orange-and-white pearlscale
- [x] All five fish swimming in the 3D tank
- [ ] Better skins for all five from side-on videos (the red, peach and celestial skins come from small, rough photo cutouts)
- [ ] Body shapes for common fancy goldfish varieties, so new fish can be added from the admin page

## Phase 5: Visitor features
- [x] Tap a fish, card and name tags
- [x] Claim and name a fish, shared, with approval queue and word filter
- [x] Photo gallery per fish with visitor uploads and approval (limits: 2,000 photos total, 1.2 MB each, 6 per visitor per day)
- [ ] Short code beside the QR code that shows a visitor is at the tank
- [x] Tank keeper's guide: what could join, and what not to add (link under the fish list)

## Phase 6: Snap and identify
- [x] Free Gemini API key created, billing off
- [x] Key stored as a Cloudflare secret named `GEMINI_API_KEY`
- [x] Photo-identify feature built (`/api/identify`), limited to 150 a day site-wide and 10 per visitor
- [ ] Photo-identify confirmed working on the live site with a real photo

## Phase 7: Launch
- [ ] Tested signed out on two phones
- [ ] QR code for thecatalanoaquarium.com made and printed
- [ ] Dad shown the admin page

## Later, one at a time
Feeding, lights and day/night, favourite fish vote, life timeline, care log, memorial wall, live temperature sensor.
