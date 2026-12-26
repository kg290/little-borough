# Baner guide

Open **Explore Baner** on the title screen to use the guide as a guest. During play, press **G**, tap **Guide** or open **Phone → Discover, Food or Plan**. The game map also links to the directory for matching destinations.

## Try it

1. Search for **dosa under ₹150** and select **Way Down South**. The matched dish comes first. Change the number of people to see the quantity and total. The menu links to the source, and delivery prices are labelled.
2. Search for **Baner Biz Bay**. Select **We Idliwale Mini** in its directory. Save it or share its direct link. Opening a shared link displays the listing before profile setup. Guest saves move to the next profile used on this browser.
3. In Overview, tap an office block. In Street, tap a named sign. At an accessible entrance, use **Enter building** from the listing or press **E** from the street. The real branch, its in-game entrance and any fictional interior are different pieces of information.
4. Choose **Plan a visit**, **Tomorrow**, **1 pm**, **2 people**, **₹500**, **1½ hours**, **Coffee** and **Food**. View the walk and its return leg, or choose **Another plan**. Try the route in game. At each stop, reopen **Guide → Continue your outing**. **Return to start** leads back to the original point.
5. For a walk outside the game, **Directions** opens [Google Maps walking directions](https://developers.google.com/maps/documentation/urls/get-started#directions-action) to the geographic pin. **Game map & taxi** uses the in-game approach instead.

## What is in the December 26, 2026 snapshot

The circle is measured from [Amar Paradigm](https://www.openstreetmap.org/way/359567759) at 18.5665964° N, 73.7720174° E. Each row includes the smaller circles. An entry can be a business, service, landmark or a building with several tenants.

| Radius | Entries | Food and cafés | Weekly schedules | Priced menus | Price rows | Venues with original menus | Photo pages |
|---|---:|---:|---:|---:|---:|---:|---:|
| 300 m | 269 | 54 | 72 | 47 | 3,508 | 12 | 31 |
| 500 m | 706 | 283 | 247 | 237 | 16,066 | 59 | 174 |
| 700 m | 1,091 | 393 | 358 | 325 | 23,404 | 80 | 277 |

- **Places.** The [directory](dist/baner-guide-places.js) combines 325 [OpenStreetMap](https://www.openstreetmap.org/copyright) records, 281 [Overture candidates](BANER-OVERTURE.md), individual branch research and local street surveys. It reconciles duplicate pins, keeps separate tenants and resolves storefronts to walkable approaches. There are 221 buildings with linked entries. Of 269 listings within 300 m, 212 have a mapped game entrance. For the others the route ends at a walkable point on the street. Street previews show the game. Address boards, doors and physical dimensions can be approximate.
- **Food.** The [restaurant importer](scripts/baner-restaurants.mjs) reviewed 564 candidate IDs. It matched 159 records to existing places and added 224. The data also includes [branch research](dist/baner-menu-facts.js) and [independent price checks](dist/baner-restaurant-menus.js). The count of prices includes separate sources and serving sizes. A group estimate covers one serving per person, adjusted for listed portions to share. It excludes other purchases, delivery fees and taxes. Meal types describe dishes. A branch may serve them only during part of its opening hours.
- **Maps.** Search and walking links open Google Maps with an outlet ID where available, or a place name and address. An unmatched search can continue on Google Maps. The packaged guide is independent of Google. A production build with `PUBLIC_GOOGLE_MAPS_BROWSER_KEY` enables an optional Places UI Kit search. Only using that control loads the provider. This feature requires a configured browser key and is off in the default build.
- **Time.** The directory uses Pune wall time even when game time is paused or accelerated. It handles split hours, late closing across midnight and listed Saturday exceptions. Open now uses published schedules. The planner uses the [Open-Meteo](https://open-meteo.com/) hourly forecast for Baner, rounded to whole degrees and local hours, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). In-game Weather controls the simulation independently.
- **Planning.** Walking times use routes through the game streets at 75 m per minute. Visits allow 15 minutes for coffee or shopping, 25 for food, 40 for working, 30 for activities, 20 outdoors and 10 for an exterior stop. The [planner](dist/baner-guide.js) checks group cost, opening through the end of a visit and the walk home. It favours unvisited stops and shorter walks in heat or rain. It offers up to three alternatives of up to three stops. Only the interests that fit appear in the result. An active outing lasts for the current session. Recent visits and favourites stay on this browser.

## Reading a menu

1. Choose **Filters → From Amar Paradigm → Within 300 m**, tick **Menu photos** and choose **Show places**. You can also search for **menu photos within 300 m**.
2. Open **Food Farmaish → Open menu book**. The original photo retains its proportions and layout. The game samples it onto a pixel grid. Double-tap a detail or use **+** to read it more closely. At 4× the reader uses all available source pixels. Drag to pan or use **Fit** to return.
3. Try **Atithi Pure Veg**. Look up **garlic bread** to open the sandwiches page. A wide screen shows two facing pages. On a phone swipe to change pages. Keyboard controls include left and right, Home, End, +, −, 0, / and Escape.
4. Where available, a selector switches between the photographed menu and typeset guide editions. For **Upsouth**, search **ghee plain dosa** to compare the two published prices. Each source keeps its own price and date. A photo can be undated or show a different price.

The [reader](dist/baner-menu-book.js) loads only visible original pages from IndiaRestros on demand. The build ships [reviewed photo references](scripts/baner-menu-pages.mjs) and section names. It skips duplicates, covers without useful content and unrelated adverts. Prices remain searchable if a photo is unavailable. The [illustrative food photos](BANER-PHOTOS.md) below a price list are examples of the dish style. They are kept outside the photographed menu.

## Refresh the data

From the project root, use Node 22 or later. For a new Overture release, install the [Overture client](BANER-OVERTURE.md) in a separate Python environment. The game has no runtime dependency on these import tools.

```sh
node scripts/baner-refresh.mjs --check
node scripts/baner-refresh.mjs
```

The first command reports source dates and which imports are due. The second runs only those imports. Use `--all` in place of `--check` to fetch all five sources. The command is ready for a daily run in a release environment. The repository has no active remote refresh job.

| Import | When due | What gets updated |
|---|---|---|
| `node scripts/baner-nearby.mjs weather` | Each new Pune date | Seven days of temperature and precipitation probabilities in IST |
| `node scripts/baner-nearby.mjs places` | Every seven days | Named places in an [Overpass](https://overpass-api.de/) extract, business fields and parseable schedules |
| `node scripts/baner-restaurants.mjs` | Every seven days | Reviewed restaurant IDs, price lists, schedules and references to menu pages via the [IndiaRestros API](https://indiarestros.com/blog/free-restaurant-api-india) |
| `node scripts/baner-branches.mjs` | Every seven days | Hours at KFC, Burger King, Theobroma, two Third Wave Coffee branches, [Croma](https://store.croma.com/croma-baner-electronics-retail-and-repair-shop-baner-pune-263525/Home), [CSB Bank](https://branch.csb.bank.in/csb-bank-ltd-baner-banks-baner-pune-299399/Home) and [Bajaj Finance](https://nearme.bajajfinserv.in/investments/bajaj-finance-fixed-deposit-investment-company-baner-pune-172617/Home). The importer also matches 12 KFC prices in this snapshot. |
| `node scripts/baner-overture.mjs --refresh` | Check after the 15th for a new monthly release | [Overture Places](https://docs.overturemaps.org/guides/places/) inside the same 700 m circle |

Other published menus and hours retain their individual check dates until the [branch records](dist/baner-menu-facts.js) are updated. The scripts leave the original [street map](dist/baner.json) and authored storefront art in place. Players use the packaged data. Opening the guide never makes a live directory or weather request.

### Read a menu

The [menu importer](scripts/baner-menu.mjs) reads text files directly. For PNG and JPEG files, install `tesseract.js@7.0.0` and `@tesseract.js-data/eng@1.0.0` in a separate tools directory and point `NODE_PATH` to its `node_modules`. The OCR step runs locally. For a PDF, first export the desired page as a high-resolution image.

```sh
node scripts/baner-menu.mjs menu.png
node scripts/baner-menu.mjs menu.png ov-7e969373-d63c-4d3e-8e45-0b13c262e41a
```

The first command prints parsed rows. The second compares rows with the linked [24K Kraft Brewzz menu](https://24kkraftbrewzz.com/demo/wp-content/uploads/2024/10/mains-desserts-bhs.pdf). Check the serving, price and branch against the original and add confirmed items with their source date. OCR output alone never changes a price.

## Verify a release

```sh
npm test
npm run release
npm run build -- <new-build-folder>
node scripts/preview.mjs 4173 <new-build-folder>/public
```

With Playwright available on `NODE_PATH` and Chrome or Playwright Chromium installed, run the following from a second terminal.

```sh
node scripts/test-discovery.cjs http://127.0.0.1:4173 <screenshots-folder>
node scripts/test-menu-book.cjs http://127.0.0.1:4173 <screenshots-folder>
node scripts/baner-guide-report.mjs <report-folder>
```

Individual discovery checks include `desktop mobile compact landscape overview touch hours catalog walk signs food arrival links`. The browser tests use a local game server and isolated profiles. They capture share and clipboard calls and verify the destination URL locally. The menu test covers both phone and desktop. Add `--real` to request original image files during this check. The report command writes CSV files containing the 300 m directory and gaps, all listings, prices, photo links and totals for each radius.

If a façade changes, run `node scripts/capture-baner-guide.cjs http://127.0.0.1:4173 <image-folder> [building ID]`. Inspect the view at phone and desktop widths and copy the resulting WebP into `dist/art/` before regenerating the release.
