# Amar Paradigm street guide

The street artwork follows the blocks within about 300 metres of the centre of
[Amar Paradigm](https://www.openstreetmap.org/way/359567759). Use the guide or
the map to find each place. In Street view, tap a named sign to open its
listing. The entrance prompt still takes you inside a playable building.

## What the sources establish

The [street reference notes](BANER-REFERENCES.md) describe the shop order,
approach roads and views used for the original block. The guide adds a
[26 December 2026 OpenStreetMap extract](dist/baner-osm-places.js) and
[Overture place records](BANER-OVERTURE.md) to the
[13 December street map](dist/baner.json). The two extracts have independent
update schedules. Specific checks for this artwork follow.

| Walk from the office | Basis for the artwork and sign targets |
| --- | --- |
| Main drive, west gate and back lane | The [original office views](BANER-REFERENCES.md#amar-paradigm-and-its-immediate-neighbours) show the entrance piers, the low wall, parking and the FlytBase, ALTEN, Mylab, 315Work Avenue and Syngenta nameplates. The gate and lobby artwork uses the existing entrances. |
| West across the lane | [Baner Biz Bay](https://www.openstreetmap.org/way/359770208) has several businesses sharing the building. [Cloud Intellect](https://cloudintellect.in/contact) lists office 306 on the third floor, [Nilon’s](https://www.nilons.com/contact-us) lists the sixth floor and [CrelioHealth](https://creliohealth.com/contact-us/) lists the eighth. The three signs act as a directory. Their position on the glass is independent of the actual office floor. The banks, bakery and food counters follow the street references. |
| North beside Emirus | The pavement follows the bends of [the road](https://www.openstreetmap.org/way/103404832). [Emirus](https://www.openstreetmap.org/way/652379167) keeps the Irani Cafe, Baokin, Yana Sizzlers & Wok and 1BHK Superbar entrances in the [reference sequence](BANER-REFERENCES.md#emirus-and-ganraj-chowk). |
| Garden side of Emirus | The [service lane](https://www.openstreetmap.org/way/1181726270) ends at [Vrundavan Mafatlal](https://www.openstreetmap.org/way/359719149). A paved apron continues to the service shutters. [Mindseed](https://mindseed.in/playgroup/pune) gives a Baner address on Mahalunge Road. The game uses [the mapped school footprint](https://www.openstreetmap.org/way/359719218). |
| Modi Square | The [restaurant listing](https://www.district.in/dining/pune/maratha-samrat-baner) and [booking page](https://www.swiggy.com/restaurants/pune/baner/maratha-samrat-18127/dineout) place Maratha Samrat at Modi Square. Its [map pin](https://www.openstreetmap.org/node/12307314917) gives the Marathi name and first floor. The nearest inferred roof outline is game footprint 358553556965. [Ellipsa Fitness Studio](https://athlitrack.com/gyms/ellipsa-fitness-studio-pune-a7480d) and its Overture record give the same building. The studio has a separate directory sign and shares the walk-up point. Its floor is unconfirmed. |
| Prime Business Bay and Sai Krupa | [Spice Factory](https://www.swiggy.com/restaurants/pune/balewadi/spice-factory-799491/dineout) gives Prime Business Bay above Men’s Avenue. [Its pin](https://www.openstreetmap.org/node/13706671664) and [the rooftop listing](https://www.district.in/dining/pune/spice-factory-baner) inform the upper restaurant. Farther west [Way Down South](https://www.openstreetmap.org/node/11299739784) has both a blade sign and lettering on the main face. |
| Golden Empire | [Wooden Street](https://www.woodenstreet.com/furniture-store-baner-pune) lists showroom 2 on the stilt floor. [Mitra](https://www.district.in/dining/pune/mitra-the-quarter-bar-baner) lists 501 and [the dining page](https://www.swiggy.com/restaurants/pune/baner/mitra-the-quarter-bar-1175228/dineout) lists floors five and six. A restaurant plaque at the base of the building points upstairs, separate from the electronics and furniture displays. |
| Pride Gateway | [Croma](https://store.croma.com/croma-baner-electronics-retail-and-repair-shop-baner-pune-263525/Contact-Us) identifies its ground-floor store. [The Boardroom](https://theboardroom.in/contact/) confirms the ninth floor at this branch. Its plaque appears on the lane side of [Pride Gateway](https://www.openstreetmap.org/way/652379169). |
| 45 Baner Street | [Atithi Pure Veg](https://indiarestros.com/r/atithi-pure-veg-baner-baner-mqk5f6fb0h) faces DMart. [De Dana Dan](https://restaurant-guru.in/De-Dana-Dan-Restaurant-Baner-Pune) lists units 101–102 on the first floor. [Marvex Fitness](https://www.marvexfitness.com/index.html) lists the sixth floor above Atithi. The three signs are separate tap targets. Across the road, the DMart, IDeaS and Sodales Labs signs use the [Amar Megaplex street references](BANER-REFERENCES.md). |

Shared entrances, shop windows, room glimpses, canopy colours, garden lamps,
crossing paint and the exact placement of street furniture are original
interpretations for the game. A lit sign conveys game time. Business hours and
menu information come from the guide. The guide and street signs can be
updated independently when tenants change.

## Verification

Run `node --test tests/baner-amar-shopfronts.test.js` from the project root.
The tests compare painted label centres with the sign hit regions in daylight,
at dusk and at night. They also check the gate sight lines, curved pavements,
school crossing and garden access. Check the full route in Street view and
Overview when changing the base footprints or road geometry.

The underlying map is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
See the [map credits](README.md) for building outlines, height estimates and licences.
