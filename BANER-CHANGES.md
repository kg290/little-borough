# What changed around Amar Paradigm

This log covers the first five discovery phases. See the [guide](BANER-GUIDE.md) for current instructions and data sources.

## Follow-up audit, 26 December 2026

1. **Locations.** The inner 300 m now has 269 entries, 30 groups of occupants and 212 mapped game entrances. The other entries use nearby walkable approaches. All six Amar Paradigm gates have routes to every destination in this circle. Merged redundant records for Auto Casaa and Anura Wellness. Corrected the positions for The Rustle Nest, Café Natural, Greystone tenants and Manipal services. Retained aliases for saved locations.
2. **Streets.** The restaurant row by Ramsmruti has four separate counters. The Rustle Nest, DS Ikon, the Imperio frontage, Exoria and Pyramid Axis have new street artwork. Amar, Biz Bay, Pride Gateway and other buildings have tenant directories. The 50 in-person places to eat and drink in the inner circle have a sign or counter linked to the guide. Some unverified shopfronts use illustrated counters next to the known approach. The game includes 104 street previews used by 555 entries, including 224 in the inner circle.
3. **Finding a place.** Street and Overview taps, the game map, guest search and the phone lead to the same listing. Search for a hospital or a named commercial block to browse its occupants. Both filtering and planning have a 300 m radius option. Free Google Maps links use an individual branch identifier where available. Live search is optional and requires separate configuration. Corrected a false collision that could cancel a walking route after a short remainder at the end of an animation frame.
4. **Menus.** Food Farmaish has a photographed page plus 84 Swiggy and 19 Zomato price rows. Upsouth has 80 Swiggy and 67 Zomato rows. The inner circle has 31 original menu photos across 12 venues and 3,508 price rows across 47. Open a book to search and turn pages. Zooming samples the same photo again, preserving the original layout. The offline OCR tool now compares prices across all available editions and handles paise. Menu pictures in the reader come from the linked outlet. Illustrations alongside the price list remain separate.
5. **Planning.** The outing planner handles coworking, unpriced activities, late openings, visits spanning midnight and a changing forecast along the walk back. It checks the radius against Amar Paradigm even if you start elsewhere. The budget applies to menu items. Fees for desks, activities and shopping remain separate.

### Known coverage gaps

Of 54 food and café listings in the inner circle, 43 have schedules. Antara Snacks, Anjali’s Kitchen, Bhagvati Prasadalaya, Nisarg Misal, The South Kitchen, Bakes by RJ and A 1 Juice have no confirmed item prices. Photos and schedules can change independently. Rebuild the [coverage report](scripts/baner-guide-report.mjs) to see exact gaps and sources for the current snapshot.

## Original build before the audit

| Area around Amar Paradigm | Listings | Food and cafés | Weekly schedules | Priced menus | Priced items |
|---|---:|---:|---:|---:|---:|
| Within 300 m | 126 | 25 | 28 | 14 | 107 |
| Within 500 m | 255 | 74 | 55 | 21 | 158 |
| Within 700 m | 389 | 112 | 83 | 33 | 243 |

Each row includes the smaller circles. A listing may describe a building, a business in it or a service. The counts do not measure playable interiors.

### 1. Places and real time

- Combined 259 OpenStreetMap records, 147 Overture candidates, existing street research and individual branch corrections. Merged duplicate records, retained source IDs, separated branches and removed superseded pins.
- Added category, address, coordinate, contact, website, amenities, source links and source dates where available. Linked 325 listings to 128 building footprints. 193 had known game approaches. The other 196 routed to nearby walkable points.
- Added Pune time independent of game time. Published schedules handle lunch breaks, overnight service, Sundays and listed bank Saturday closures. The display refreshes as time passes and when the page becomes visible.
- Added an hourly seven-day temperature and rain forecast for planning. The weather inside the game still follows its own controls.
- Added a maintenance command to check which sources need refreshing and run the imports. It checks weather daily, OSM listings and eight official branch pages weekly and Overture releases monthly. The first branch import also matched 12 KFC prices. Most prices still need individual checks. No live refresh job was activated.

### 2. Streets and buildings

- **Amar Paradigm** gained coordinated paving, pedestrian access to six arrival points, entrance and office signs, a security booth, a glazed lobby and details on the rear approach.
- **Baner Biz Bay** gained distinct shop and office signs, bank counter details, bakery displays and separate targets for its tenants. These include We Idliwale Mini, La Chérie, Mother’s Kitchen, Thorat’s, CSB Bank, Canara Bank, Cloud Intellect, Nilon’s and CrelioHealth.
- **Emirus and the lane behind it** gained café windows and signs, a garden entrance, scooter bays, lighting, curved pavements and a crossing to Mindseed. Irani Cafe, Baokin, Yana and 1BHK have distinct tap areas.
- **Modi Square** gained a first-floor restaurant frontage for Maratha Samrat and a separate Ellipsa sign. **Prime Business Bay** gained a Spice Factory frontage. **Sai Krupa** gained Way Down South signage.
- **Golden Empire and Pride Gateway** gained tenant signs and displays for Wooden Street, Mitra, Croma and The Boardroom. **45 Baner Street** gained separate Atithi, De Dana Dan and Marvex targets. Across the road, **Amar Megaplex** has distinct DMart, IDeaS and Sodales targets.
- Added day and night rendering and aligned sign tapping with the visible faces. [Street research](AMAR-STREET-DISCOVERY.md) distinguishes verified names and floors from artistic details.

### 3. Find and visit a place

- Added **Explore Baner** at the profile screen for guests, **Guide** on the HUD, **G** on the keyboard, **Baner guide** from a map selection, and **Discover**, **Food** and **Plan** on the phone.
- Added a searchable neighbourhood map with panning, zoom, fit, place markers, building highlights and walking paths. Building taps, individual sign taps and nearby interactions open the relevant listing or tenant directory.
- Added listing pages with contact links, schedules, services, related tenants, source links and 34 game street previews shared across 143 listings.
- Added local favourites, guest-to-profile save transfer, recent visits, share links and direct URLs that open before choosing a character.
- Connected listings to walking, cycling, auto, driving, the taxi screen and existing building entrances. Google Maps walking directions use the real-world pin. The game uses its own reachable approach.

### 4. Food

- Added 41 researched food profiles. 33 had individual prices, including 15 based on delivery menus. Items include serving, meal type, dietary information when published, and original menu links.
- Added dish and venue search, budget, people, distance, food preference, meal, opening time, Wi-Fi, laptop use, parking, charging and outdoor seating filters. Search can interpret phrases such as “dosa under ₹150” and “coffee for two”.
- Added per-person and group totals for 1–8 people, including shared portions, delivery price labels and linked sources.
- Added 10 [credited example food images](BANER-PHOTOS.md). These illustrate dishes rather than depicting every venue’s actual serving.
- Added an offline menu reader for text and images, with optional local OCR and comparison against published prices.

### 5. Plan a visit

- Choose origin, date, Pune start time, budget, time available, group size, diet and interests.
- The planner estimates walking time from game routes at 75 m/min, allows time at each stop, checks closing times, weighs heat, rain and past visits, and includes the return journey.
- View up to three choices with up to three stops each, item costs, stop times, travel and route previews. Start an outing, continue after each arrival and return to the start. Active outings last for the session.

### Packaging and checks

- Split the guide into a separately loaded script and stylesheet. Added image capture, production packaging, asset hashing, source attribution and documentation.
- Added 43 automated checks. The original test count went from 586 to 629 passing. Browser checks covered desktop, phones, landscape, touch, building taps, a different browser time zone, opening all 389 listings, and a complete outing back to Amar Paradigm.
- Earlier multiplayer and apartment changes are excluded. Six files already had other edits when work began. The file list below counts those files once.

## Corrections since the original build

- Added **Food Farmaish** next to Fabindia and **Upsouth** at Mahavir Park. Both have source links, published times, telephone numbers, walking approaches, original street art and a shareable listing. Added eight and ten priced delivery items respectively.
- **Food Pharmaish** and **Up South** resolve to the intended restaurants. Way Down South and the separate Farmaaish remain distinct.
- Connected map searches and the Restaurants filter to the guide, including dish search. Existing playable menus, street stalls and their progress are preserved.
- Adjusted the signboard and planting that blocked these frontages. Checked day and night tap positions, clicking each sign and walking to each business on a phone-sized display.

## File inventory of the original five phases

26 files were edited and 76 added. These paths refer to the working tree and may include subsequent corrections.

### Game, web and build files (26)

[README.md](README.md) · [dist/baner-amar.js](dist/baner-amar.js) · [dist/baner-atlas.js](dist/baner-atlas.js) · [dist/baner-bizbay.js](dist/baner-bizbay.js) · [dist/baner-buildings.js](dist/baner-buildings.js) · [dist/baner-court.js](dist/baner-court.js) · [dist/baner-dining.js](dist/baner-dining.js) · [dist/baner-emirus.js](dist/baner-emirus.js) · [dist/baner-empire.js](dist/baner-empire.js) · [dist/baner-forecourt.js](dist/baner-forecourt.js) · [dist/baner-gateway.js](dist/baner-gateway.js) · [dist/baner-hud.js](dist/baner-hud.js) · [dist/baner-life.js](dist/baner-life.js) · [dist/baner-megaplex.js](dist/baner-megaplex.js) · [dist/baner-neighbour-emirus.js](dist/baner-neighbour-emirus.js) · [dist/baner-neighbour-landmarks.js](dist/baner-neighbour-landmarks.js) · [dist/baner-phone-art.js](dist/baner-phone-art.js) · [dist/baner-phone.js](dist/baner-phone.js) · [dist/baner-rajyog.js](dist/baner-rajyog.js) · [dist/baner-street-walls.js](dist/baner-street-walls.js) · [dist/baner-west.js](dist/baner-west.js) · [dist/baner.css](dist/baner.css) · [dist/baner.js](dist/baner.js) · [dist/index.html](dist/index.html) · [dist/release.json](dist/release.json) · [scripts/production.mjs](scripts/production.mjs)

### Guide modules and data (13)

[dist/baner-branch-updates.js](dist/baner-branch-updates.js) · [dist/baner-discovery.css](dist/baner-discovery.css) · [dist/baner-discovery.js](dist/baner-discovery.js) · [dist/baner-food-photos.js](dist/baner-food-photos.js) · [dist/baner-forecast.js](dist/baner-forecast.js) · [dist/baner-guide-entry.js](dist/baner-guide-entry.js) · [dist/baner-guide-map.js](dist/baner-guide-map.js) · [dist/baner-guide-places.js](dist/baner-guide-places.js) · [dist/baner-guide-views.js](dist/baner-guide-views.js) · [dist/baner-guide.js](dist/baner-guide.js) · [dist/baner-menu-facts.js](dist/baner-menu-facts.js) · [dist/baner-osm-places.js](dist/baner-osm-places.js) · [dist/baner-overture.js](dist/baner-overture.js)

### Street views captured in Little Borough (34)

[dist/art/baner-front-1013273698.webp](dist/art/baner-front-1013273698.webp) · [dist/art/baner-front-1122248412.webp](dist/art/baner-front-1122248412.webp) · [dist/art/baner-front-1122248413.webp](dist/art/baner-front-1122248413.webp) · [dist/art/baner-front-1379102888.webp](dist/art/baner-front-1379102888.webp) · [dist/art/baner-front-1389330264.webp](dist/art/baner-front-1389330264.webp) · [dist/art/baner-front-1389330272.webp](dist/art/baner-front-1389330272.webp) · [dist/art/baner-front-1389330294.webp](dist/art/baner-front-1389330294.webp) · [dist/art/baner-front-1462856902.webp](dist/art/baner-front-1462856902.webp) · [dist/art/baner-front-1462856904.webp](dist/art/baner-front-1462856904.webp) · [dist/art/baner-front-1462856918.webp](dist/art/baner-front-1462856918.webp) · [dist/art/baner-front-1462856919.webp](dist/art/baner-front-1462856919.webp) · [dist/art/baner-front-1482855408.webp](dist/art/baner-front-1482855408.webp) · [dist/art/baner-front-1483440484.webp](dist/art/baner-front-1483440484.webp) · [dist/art/baner-front-358553556965.webp](dist/art/baner-front-358553556965.webp) · [dist/art/baner-front-359567489.webp](dist/art/baner-front-359567489.webp) · [dist/art/baner-front-359567702.webp](dist/art/baner-front-359567702.webp) · [dist/art/baner-front-359567713.webp](dist/art/baner-front-359567713.webp) · [dist/art/baner-front-359567759.webp](dist/art/baner-front-359567759.webp) · [dist/art/baner-front-359719218.webp](dist/art/baner-front-359719218.webp) · [dist/art/baner-front-359719270.webp](dist/art/baner-front-359719270.webp) · [dist/art/baner-front-359719372.webp](dist/art/baner-front-359719372.webp) · [dist/art/baner-front-359719405.webp](dist/art/baner-front-359719405.webp) · [dist/art/baner-front-359770208.webp](dist/art/baner-front-359770208.webp) · [dist/art/baner-front-359786407.webp](dist/art/baner-front-359786407.webp) · [dist/art/baner-front-359786434.webp](dist/art/baner-front-359786434.webp) · [dist/art/baner-front-359786462.webp](dist/art/baner-front-359786462.webp) · [dist/art/baner-front-359924624.webp](dist/art/baner-front-359924624.webp) · [dist/art/baner-front-359931898.webp](dist/art/baner-front-359931898.webp) · [dist/art/baner-front-359931901.webp](dist/art/baner-front-359931901.webp) · [dist/art/baner-front-652379167.webp](dist/art/baner-front-652379167.webp) · [dist/art/baner-front-652379168.webp](dist/art/baner-front-652379168.webp) · [dist/art/baner-front-652379169.webp](dist/art/baner-front-652379169.webp) · [dist/art/baner-front-654020977.webp](dist/art/baner-front-654020977.webp) · [dist/art/baner-front-668673535.webp](dist/art/baner-front-668673535.webp)

### Illustrative food thumbnails (10)

[dist/art/baner-food-biryani.webp](dist/art/baner-food-biryani.webp) · [dist/art/baner-food-brownie.webp](dist/art/baner-food-brownie.webp) · [dist/art/baner-food-bun.webp](dist/art/baner-food-bun.webp) · [dist/art/baner-food-cappuccino.webp](dist/art/baner-food-cappuccino.webp) · [dist/art/baner-food-chai.webp](dist/art/baner-food-chai.webp) · [dist/art/baner-food-cheesecake.webp](dist/art/baner-food-cheesecake.webp) · [dist/art/baner-food-coffee.webp](dist/art/baner-food-coffee.webp) · [dist/art/baner-food-dosa.webp](dist/art/baner-food-dosa.webp) · [dist/art/baner-food-idli.webp](dist/art/baner-food-idli.webp) · [dist/art/baner-food-pizza.webp](dist/art/baner-food-pizza.webp)

### Import, capture and verification tools (7)

[scripts/baner-branches.mjs](scripts/baner-branches.mjs) · [scripts/baner-menu.mjs](scripts/baner-menu.mjs) · [scripts/baner-nearby.mjs](scripts/baner-nearby.mjs) · [scripts/baner-overture.mjs](scripts/baner-overture.mjs) · [scripts/baner-refresh.mjs](scripts/baner-refresh.mjs) · [scripts/capture-baner-guide.cjs](scripts/capture-baner-guide.cjs) · [scripts/test-discovery.cjs](scripts/test-discovery.cjs)

### Automated tests (8)

[tests/baner-amar-shopfronts.test.js](tests/baner-amar-shopfronts.test.js) · [tests/baner-branches.test.js](tests/baner-branches.test.js) · [tests/baner-discovery-data.test.js](tests/baner-discovery-data.test.js) · [tests/baner-guide-places.test.js](tests/baner-guide-places.test.js) · [tests/baner-guide.test.js](tests/baner-guide.test.js) · [tests/baner-menu-facts.test.js](tests/baner-menu-facts.test.js) · [tests/baner-menu-import.test.js](tests/baner-menu-import.test.js) · [tests/baner-overture.test.js](tests/baner-overture.test.js)

### Source notes and guides (4)

[AMAR-STREET-DISCOVERY.md](AMAR-STREET-DISCOVERY.md) · [BANER-GUIDE.md](BANER-GUIDE.md) · [BANER-OVERTURE.md](BANER-OVERTURE.md) · [BANER-PHOTOS.md](BANER-PHOTOS.md)
