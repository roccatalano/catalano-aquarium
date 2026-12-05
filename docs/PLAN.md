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
- [ ] Worker routes for photos
- [x] D1 database: fish, names, pending approvals (created automatically on deploy)
- [ ] R2 bucket for gallery photos
- [ ] Admin password set as a Cloudflare secret named `ADMIN_PASSWORD`
- [x] Admin page (`/admin`): approve or reject names, remove a name
- [ ] Admin page: approve photos; add, edit and remove fish

## Phase 4: Fish
- [ ] Videos of the four remaining fish, plus head and whole body of the orange-and-white pearlscale
- [ ] All five fish skinned and swimming
- [ ] Body shapes for common fancy goldfish varieties, so new fish can be added from the admin page

## Phase 5: Visitor features
- [x] Tap a fish, card and name tags
- [x] Claim and name a fish, shared, with approval queue and word filter
- [ ] Photo gallery per fish with visitor uploads and approval
- [ ] Short code beside the QR code that shows a visitor is at the tank
- [ ] Tank keeper tab: what could join, and what not to add

## Phase 6: Snap and identify
- [ ] Free Gemini API key created, billing off
- [ ] Key stored as a Cloudflare secret
- [ ] Photo-identify feature

## Phase 7: Launch
- [ ] Tested signed out on two phones
- [ ] QR code for thecatalanoaquarium.com made and printed
- [ ] Dad shown the admin page

## Later, one at a time
Feeding, lights and day/night, favourite fish vote, life timeline, care log, memorial wall, live temperature sensor.
