# Little Borough

[Play on Vercel](https://little-borough-bice.vercel.app/) · [Browse all Baner locations by area](BANER-LOCATIONS.md) · [Location spreadsheet](BANER-LOCATIONS.csv)

## Production build

Run `npm ci` once for the pinned bundler. Use `npm test` and `npm run release`, then `npm run build -- <empty-directory>` to prepare a static release. Use a new directory for each build. The local preview still works directly from `dist` with `npm run dev`.

The output directory contains `vercel.json` and `public/`. The browser starts downloading the game, map and terrain together. The build checks that the packed coordinates and heights decode exactly to the original data. The original map remains available through Controls & credits. Baner loads its room code on first entry. Classic shares artwork with Baner and has a separate save.

Each asset URL contains a hash of its own contents. Browsers can reuse identical files for a year across releases, even when game code changes. The location spreadsheet at `/baner-locations.csv` downloads only on request. Refresh the guide and CSV when the map directory changes.

## Ride the Pink Line

Press **L**, tap **Metro** or choose **Ride → Metro**. Pick a boarding station and tap a destination on the line. The game suggests the closest gate by straight-line distance. **Go to station** follows the walking, cycle or auto route. **Taxi to gate** switches the first leg to a taxi. Both options board the next available service automatically.

The seven stops are Sports Complex, MITCON, R K Laxman Museum, High Street, Balewadi Phata, Baner Gaon and Pashan Link Road. The line runs in both directions in the game. Open **Map → Metro** to see it, or look for the pink **M** near a station entrance and press **E** at the gate. On the map, **Route** and **Take taxi** go to the selected station at street level. Use the pink metro button to plan a train journey.

On the platform you can skip the wait. During the ride use **V** to switch windows, **C** for photos and the **1× / 3× / 6×** control to change the timetable speed. The default is 3×. The trip banner or **Esc** shows upcoming stops and lets you get off early. Your usual outdoor view returns at the exit. Reloading mid-trip places you at the last station reached. Service times and gate positions are for gameplay.

## Baner, Pune · Amar Paradigm

Baner starts in **Overview** on desktop and mobile. Press **V** or choose **Menu → Street view** to switch cameras. The game remembers your choice on this device.

Open **M → Amar Paradigm** to return to the Baner Road gate from an existing save. From the starting angle in Street view, press **[** once to face the Syngenta entrance. Zoom out one step to see the roof. Press **E** to enter the lobby, read the directory or take the lift to floors 1 through 7.

Use **[** and **]** or the two curved arrows to turn in 45° steps. From the starting angle, **Amar Paradigm · Gate 3** faces the west entrance. Turn four steps to look across the lane at Ellora Pride, Baner Biz Bay and the roadside stalls. Search the map for **Coffee kiosk**, **Onion pickup**, **Produce cart** or **Covered cart** to visit each one. The camera resets to its Baner Road bearing on reload. Press **V** or open the menu to switch between street and overhead views. That choice is saved. The minimap follows the camera, while the full map keeps north at the top.

Walk east along Baner Road past **Avenue Imperia** and **Fabindia** to reach **Antara Snacks**, the **Dalcha rice stall**, **Interior Company** and **Davangiri Loni Dosa**. The showrooms at **Golden Empire** and **Pride Gateway** are on the opposite side of the divided road.

Continue east past **Jyoti Mini Market**, **Traya** and **Baner Pharma**. Face **A Taste of Indore** for poha, or cross to the tiled pavement from **Dakshin Tiffins** to **Parihar Cycles**. Enter Dakshin Tiffins to try the idli steamer. **Greystone** and **Prospera** stand across from **Icon Tower**. Search the map for individual offices and shops to route to their street entrances.

Beyond Icon Tower, **Shrileela Plaza**, **Ranade Capital** and **Aria Tower** face **Tiara Spaces**, **Airawat Handicraft**, **Unity Commercial** and **Shree Capital**. From the starting bearing turn twice left for the jewellery shops or twice right for the restaurants. Try tapping the Pizza Hut sign. The map selects that entrance and lists other businesses in Tiara Spaces. The search box still covers the entire district. Select **Route** or **Take taxi** to visit the entrance.

Turn four steps from the starting view to head west towards **Rajyog Society**. Look for **Prime Business Bay**, **Techlead**, **Way Down South** and **Unecha Estate** on the right. Farther west, **Amar Megaplex** and **DMart** face **Manipal Hospital** across Baner Road. Walk through either hospital gate or take a taxi to the western entrance.

Buses brake, open their doors and exchange passengers at 32 stops, including both directions at Rajyog and DMart. These are ambient routes. For a ride to a chosen destination, use **Map → Take taxi**.

Your character walks to the rear door, rides to the drop-off and walks to the selected entrance. **Esc** ends the trip early. Reduced motion shortens the visual transition to a fade. With **Menu → Sound** on, passing engines follow the camera, bus doors hiss and rain gets quieter inside the taxi.

Open **Map → Restaurants** to find 13 places to eat, sorted by distance. Search for a place or a dish, then choose **Route** or **Take taxi**. Walk up to the doorway, press **E** or tap the menu prompt and choose a dish. **Baner passport** saves one check per restaurant, alongside the six **Street food** counters. Walking away ends the animation.

Try **Irani Cafe** for bun maska. From the starting camera bearing, turn four times to face the Emirus storefronts. Walk north past **Baokin** and **Yana Sizzlers & Wok** to **1BHK Superbar**. Across the lane, look for the Crosswinds wall.

On Baner Road near Ganraj Chowk, turn left twice to face **Agastya** at the east end of Krushnai. The breakfast ride now finishes here. Turn around for **La Commercia**. Farther west, **Paramhans Pure Veg** and **Kolhapuri Khanaval** share a checkerboard pavement beside Crompton. See [street references and modelling notes](BANER-REFERENCES.md#emirus-and-ganraj-chowk).

See the [street reference notes](BANER-REFERENCES.md) for the views, sources and limits of the reconstruction. Streets and building footprints take up two-thirds of their original length. Walking, cycling and autos keep their original pace. The map shows real distances and estimates travel time through the miniature city. A mapped kilometre takes about 1 minute 48 seconds on foot. Hold Shift or Run to sprint.

Run `npm run dev` and open [Baner](http://127.0.0.1:4173/). The game starts on Baner Road at Amar Paradigm. Use WASD, arrow keys, the touch pad or a tap on the street to move. Press M for a map of Baner and its approaches. Search for a destination or drop a pin. Choose **Route** to use your current transport or **Take taxi** to walk to a waiting car, ride along mapped public streets and walk the last stretch. Tap the trip banner or press Esc to end a ride early. Taxi service requires a connected road and a walkable approach at both ends. Reloading preserves your position and ends the current trip.

Search for **Sai Empire**, **Primrose Mall**, **Tamhane Complex** or **Jupiter Hospital** to see the new blocks. The [district notes](BANER-DISTRICT.md) link the street references, other neighbourhoods and map generation steps. The play area includes the full Baner village boundary and extends beyond it to retain the original walking routes and saves.

B switches between walking, cycling and taking an auto. E interacts, R opens timed runs, C saves a photo and T changes time and weather. Esc opens the menu and the Baner passport. The [classic game](http://127.0.0.1:4173/classic.html) retains its own save.

The adapted [map database](dist/baner.json) is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). It includes a margin for scenery. Coordinates are local metres east and south of the public landmark. Height estimates use [Google Research Open Buildings Temporal v1](https://sites.research.google/gr/open-buildings/temporal/) under ODbL 1.0 with modified Copernicus Sentinel data. Additional corroborated roof outlines come from [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) under [CDLA Permissive 2.0](dist/CDLA-Permissive-2.0.txt). [Baner Hill](BANER-HILL.md) describes the Copernicus elevation source. Shop placement, foliage, interiors and traffic are interpretations. The routes are for gameplay.

## Little Borough Classic

Little Borough is a free-roaming pixel-art game for desktop and touch screens. Choose **Play** to start on Central Avenue, **Continue** to resume your last outing, **Street runs** to race the clock or **Lo-fi rooms** to listen. Sound can be toggled on the title screen. There is no required story or order of play.

## Play

- **Street runs** — Press R or choose Runs. Follow the arrow and steer or tap through every ring. Use Space or Dash for a short boost on foot. The four courses award bronze, silver and gold medals. Daily double changes with the device's local date. Beat your best run by racing its ghost. The fastest path for each course is kept locally for runs under 90 seconds. Pause with Escape or the pause button to retry or return to your previous spot.
- **Star hunt** — Walk over the 30 gold stars hidden across the city, shops, rooftops, stations and coast. Open Outfits with B or tap the star count for clues. Three stars unlock Lagoon, fifteen unlock Twilight, and completing a street run unlocks Sunbeam. Select a suit to wear it.
- **Photo mode** — Open Photo with C. Choose a lens, zoom and optional place and time stamp, then select **Save PNG**. Photos omit the controls and collectibles. They stay on your device.
- **Map** — Tap the place name or press M. On foot, choose Walk or Fast travel and select a destination. Fast travel leaves you outside the door. Opening hours still apply.

## Explore

Ten adjoining neighborhoods share a 190 × 61-tile street map. The three long streets connect Orchard Green in the west to Harbor Point in the east. Use the map to walk to the orchard bandstand or the lighthouse, or cycle between them via Westbank, Market Row and Central Avenue. The original 59 buildings have 134 furnished floors. Sixteen main addresses have three floors apiece. The other 43 homes, stores and glasshouses have two each. A working elevator connects the floors at each address. The post office and café also have stairs.

Try running a film in the auditorium, following it back to the projection booth, or operating the newspaper press. Upstairs at the post office, a tracing table reveals a watermark. At home, you can sit by the mending basket or use the washing machine. The clock, street lamps, traffic, residents and working equipment change during play. Storefronts and street objects are layered over walkable ground, so the player can pass in front of a delivery van or behind an overhanging tree.

| Action | Keyboard | Pointer or touch |
| --- | --- | --- |
| Move | WASD or arrows | Select clear ground or use the thumb pad |
| Run | Hold Shift | Toggle Run |
| Dash on foot | Space | Dash |
| Street runs | R | Runs |
| Stars and outfits | B | Outfits or the star counter |
| Photo mode | C | Photo |
| Punch | J | Punch |
| Knife attack | K | Knife |
| Use a doorway, stair, chair, object or bicycle | E or Enter | Select the object or press Use nearby |
| Brake while cycling | Space | Brake button |
| Park the bicycle | Stop at a curb and press E | Use the nearby action |
| Open map or menu | M or Esc | Place name or menu in the upper-right corner |
| Zoom or pause | + / − or P | Open the menu for zoom, fullscreen and sound |
| Look around the entire city | V | City view, then drag and pinch or scroll |
| Change the time, season and weather | T | Tap the clock in either view |
| Listen or watch the streets | L | Lo-fi, or use the radio at home, the café window table or the station ticket machine |

Select a building or **Walk to bicycle** on the outdoor map to travel there on foot. Expand **Homes, glasshouses & stores** for the side streets. Use movement keys to take over at any time. Indoors, walk to the elevator and press **E**, or tap the doors. **G** returns you to the street entrance. Use **M** to find the elevator, exit and work surface on the floor plan. At Mending Flat, you can collect linen in the first-floor laundry, embroider it in the sewing studio on the second floor and lay the finished mat out downstairs. Each main address has its own optional activity. Browser storage preserves your floor, position, activity progress, field notes, switches and bicycle on this device and site.

In **City view**, choose a building on the map or in **Places**. Select a floor, **All** to watch the lift and all rooms together, or **Below** for a cross-section of the service tunnels. Choose **Follow** to search by name or occupation. The camera follows residents between the street, their home and their workplace. **Free roam** returns to the character you left behind.

**Lo-fi** plays four scenes with original music and ambient sound. Switch scenes with the arrow keys, use Space to pause audio and open the mixer to change the two levels independently. Move the pointer or tap to reveal the controls. The city tour uses the live simulation. The other three views are illustrated listening scenes.

The clock slider changes the light, traffic and resident schedules together. The speed control cycles through 1×, 10×, 60× and Still. A normal day lasts 30 minutes. In Settings, **Daylight** and **Night** override the light while the clock continues to run. Moving the slider restores world lighting. Settings also include reduced motion, fullscreen and sound.

## Routes and activities

- **After dark** — Set the clock to 9 PM and choose Rain on Central Avenue to see neon ripple on the pavement. The clock also lists each festival and its neighborhood. From 6 to 11 PM look for spring blossoms at Glasshouse Gardens, summer lights on Central Avenue, the autumn harvest at Orchard Green or the winter market on Market Row. Fireworks run from 8 to 10 PM. Choose **Celebrate now** for an immediate show.
- **Power and hours** — A different neighborhood loses power each day from 2 to 3 AM. Select a specific district in the clock or switch outages off. Affected screens are unusable until power returns. Eight businesses have opening hours on the map. Use a closed door and choose **Wait until open** to advance the clock.
- **Metro** — Select Westbank, Bramble Court or Central Avenue Metro in the map. Use the stairs and check the platform signs. A and B each go directly to another station. The station map has walking links to both trains and the street exit.
- **Coast** — Visit Shell Beach or Crescent Bay from the street map. Walk into deep water to swim. At either jetty, use the mooring to call the boat, then board. Steer with the movement controls or tap the water. Use the boat at sea to jump in, then swim alongside to reboard. Three small islands lie offshore.
- **Upstairs** — Step onto the balcony at Mending Flat or go to the top floor of Juniper Café or Alder Court Apartments for the café veranda and rooftop garden. The floor map lists outdoor doors.
- **Screens** — Paint a 16 × 9 picture on the computer at home or in The Reading Room. Tune the TV to channel 03 to see it. Play Lantern Run at Lyric Cinema, or visit Sunbeam Arcade for both Lantern Run and Star Catch. The picture, TV channel and best scores save in this browser.
- **Construction** — Use **Next day** to see two new buildings rise near Harbor Point. Paws on the Pier opens on day 3 and Sunbeam Arcade on day 4. The renovations at Alder Court and Brick Kiln keep their entrances usable throughout.
- **Pets** — Choose **Find animals** on the street map and use a nearby cat or dog to befriend it. Paws on the Pier also lets you choose a companion. One pet at a time can follow you. Use the map to send it home to Mending Flat, call it back or let it roam again.

Follow a porter or inspect the shop shelves as stock arrives. The bakery receives flour at 6 AM, the florist gets plants at 8 AM, the café gets coffee at 10 AM and the market receives fruit at noon. Each round takes one game hour. Rain collects at the curb, moving wheels throw spray and the ground dries gradually. Pigeons take off when a walker or rider comes too close.

## Combat

Approach a resident on foot until a name and three health bars appear. Use **J** to punch or **K** for a knife attack. A punch removes one bar and a knife attack removes two. Attacking cancels an automatic walk. Talking, using furniture and cycling keep their existing controls.

Injuries and deaths are saved on the current device and website. **Settings → Restore residents** revives everyone and clears injuries without changing the rest of the save. **Pixel blood** controls the impact particles and fading stains.

## Local preview

Run `npm run dev` with Node.js 22 or newer. Open [the local game](http://127.0.0.1:4173/). The development server binds to this computer and reloads the browser when a file in `dist/` changes. You can supply a different port with `npm run dev -- 4174`.

## Vercel publishing

Pushing to GitHub `main` triggers the connected Vercel project. The root `vercel.json` runs `npm run build` and serves only `build/public/`. For a manual release, use the prebuilt workflow below.

Prepare the [production build](#production-build), link its output directory to the existing Little Borough project, and run `vercel deploy --prod` from that directory. Only `public/` is served. Keep `.vercel/` outside `public/` and `dist/`. The game runs in the browser and needs no application server. Compare the deployed `/release.json` build ID with the build output.

Visible production tabs check for releases every five minutes and on focus or reconnect, with a 30-second minimum between checks. A release change saves the current outing before reloading. Each host has its own browser save.

## Working on the city

- `play.js` contains the race rules, local records, star locations and outfit unlocks. `arcade.js` handles the title, outfit selection, run controls and results. `play-art.js` draws the pixel lettering, icons and markers. `photo.js` exports a clean frame.
- `hero.js` selects poses from the original walker sheet and tints the unlocked outfits. `indoor-light.js` shares window geometry with the room artwork. Pixelify Sans is bundled with its [OFL license](dist/art/PixelifySans-OFL.txt). The [lookout illustration](dist/art/lookout.png) is original title art made with Imagegen.

- `districts.js`, `central.js`, and `street-art.js` define street geometry, entrances, furniture, interactions, and architectural placement. `facades.js` paints street elevations at native pixel resolution.
- `rooms.js`, `indoor-layout.js`, `upper-floors.js` and the interior catalogs define floor plans, lift locations and furnishing footprints. `elevators.js` finds the stops for a building. `workstations.js` links its materials and activities across floors. `art/` contains original sprite sheets for street life, buildings and furnishings.
- `world.js` handles walkable geometry, pathfinding, interaction targeting and the save store. `game.js` connects movement, building transitions, sound and saving to the browser.
- `traffic.js` manages five circuits, scheduled bus stops and vehicle yielding. `bicycle.js` handles steering, braking, parking and route planning. `residents.js` supplies local pedestrians and indoor workers.
- `render.js` follows the player at gameplay scale indoors and outdoors. The city caches ground tiles and sprites, sorts objects by depth and fades foreground scenery that would cover the player.
- `observer.js` runs the independent city camera. `apartments.js` assembles side-street addresses from local furniture groups. `open-room.js` uses the same floors as free roam. `cutaway.js` supplies lift graphics for both views.
- `daylight.js` paints the sun, building shadows and evening lighting. `seasons.js` handles seasonal surfaces and particles. `listening.js` controls the window scenes, touring camera and stereo mix.
- `growth.js`, `deliveries.js` and `street-life.js` supply the changing construction sites, plant growth, shop stock and moving street details. `weather.js` updates the water level shared by drains, road surfaces and vehicle spray.
- Run `npm test` for reachability, stair links, bicycle behavior, resident targeting and traffic clearance.
