# Amar Paradigm · Overture Places

[`dist/baner-overture.js`](dist/baner-overture.js) is a local, modified extract of the
[Overture Places theme](https://docs.overturemaps.org/guides/places/). It supplies
business candidates within 700 metres of Amar Paradigm's footprint centre
(18.5665964° N, 73.7720174° E). The independent street and building database
continues to use the sources listed in [README.md](README.md).

## Refresh

The importer uses Node 22 and the
[official Overture client](https://docs.overturemaps.org/getting-data/overturemaps-py/).
In a Python 3.11+ virtual environment, run these commands from the project root.

```sh
python -m pip install overturemaps==2.2.0
node scripts/baner-overture.mjs --refresh
node --test tests/baner-overture.test.js
```

`--refresh` reads the [STAC catalogue](https://stac.overturemaps.org/catalog.json)
for the current release. It passes an explicit release and 1.4 km bounding box
to the client on PATH, or the executable at `OVERTUREMAPS_CLI`. Only the Places
theme is requested. The browser never downloads GeoParquet or contacts STAC.

These commands reproduce the original extract while the upstream release remains
available. The second command also works with a saved GeoJSON file.

```sh
overturemaps download --bbox=73.76535,18.56024,73.77868,18.57295 -t place -f geojson -r 2026-12-16.0 --stac -o amar.geojson
node scripts/baner-overture.mjs amar.geojson 2026-12-16.0
```

## How to use the data

The December 16, 2026 import yielded 1,271 features in the rectangle, 1,162 in
the circle and 281 selected candidates, including 67 food and drink listings.
Selection uses the same local metres per degree as the game map. The importer
keeps selected public-facing categories, source confidence of at least 0.85,
Indian branch records with provider timestamps from 2023 onwards, and a limited
set of source licences. It excludes explicit closures, duplicate storefronts
and a few known mismatched pins. See [the import rules](scripts/baner-overture.mjs)
for the category mapping and local corrections.

* `id` is the Overture GERS ID with an `ov-` prefix. `lat` and `lon` are source pins.
  Physical entrances and game interactions have their own locations.
* `kind` is the game category. `category` retains the provider's main taxonomy
  where present. Branch names, addresses and public contact details come from
  the source record. Tracking parameters are stripped from website links.
* `sourceDate` is the latest contributor timestamp, excluding Overture's score
  calculation. `confidence` describes the existence of the place. Neither field
  establishes opening hours, current service, prices or door access.
* `overtureRelease`, `overtureCredits` and each record's `sources` travel with the
  generated extract. The imported subset can change between monthly releases.

## Attribution

Data adapted from the [Overture Maps Foundation](https://overturemaps.org/).
The [source attribution list](https://docs.overturemaps.org/attribution/#places)
identifies the providers and their licences.

* [Meta](https://about.meta.com/), [Microsoft](https://www.microsoft.com/),
  [PinMeTo](https://www.pinmeto.com/), [Uberall](https://uberall.com/) and the
  Overture contribution are distributed under
  [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/).
  Distribute [the licence text](dist/CDLA-Permissive-2.0.txt) with the data.
* [AllThePlaces](https://www.alltheplaces.xyz/) contributes
  [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) data.
