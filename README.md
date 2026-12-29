# United by Rail

One imagined passenger railway for all of Europe: 50 countries, 382 stations and 192 lines, growing from 2030 to 2050, with a full timetable.

| Folder | What it is |
|---|---|
| [`map/`](map/) | The network map: lines, trip planner, countries, and views of what Europe needs |
| [`country/`](country/) | All 50 countries, one at a time, each with its towns, local lines and trips |
| [`companion/`](companion/) | Rail Companion: trips, live trains, departures, passport, tickets, station words, posters and a small tycoon game |
| [`rush/`](rush/) | Rail Rush: travel games, daily puzzles, Case File and the Lisbon to Istanbul journey |
| [`wiki/`](wiki/) | The Wiki: an article for every country, line and station |
| [`builder/`](builder/) | Rail Builder: draw your own network, or try the budget challenge |
| [`suite/`](suite/) | The look and the bar shared by every page, and the home page's script |
| [`source/`](source/) | The lists of stations and lines, and the scripts that turn them into the map's data |

## Putting it online

It is plain HTML, so there is nothing to build. In the repo's settings, go to **Pages → Deploy from a branch → `main` / root**.

## Changing the network

Edit `source/stations.txt` or `source/lines.txt`, then rebuild `map/data.js` and `map/land.js`:

```sh
cd source
npm install
mkdir -p geo
curl -L -o geo/countries-50m.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json
curl -L -o geo/ne_10m_railroads.json https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_railroads.geojson
curl -L -o geo/lakes.json https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson
npm run build
```

The departure minutes are in `map/times.js`. After changing lines, run `npm run times` to choose new ones, so that trains still meet at the big stations. How the timetable works is in `map/timetable.js`.

### Changing a country's local lines

Each country has one file in `source/countries/`. A line's kind is `express`, `fast`, `main`, `local` or `mountain`. Change it, and rebuild:

```sh
curl -L -o geo/stations-eu.csv https://raw.githubusercontent.com/trainline-eu/stations/master/stations.csv
npm pack cities.json && tar xzf cities.json-*.tgz && python3 places.py package/cities.json
npm run local
```

That writes one file a country to `country/local/`. The outlines in `country/shapes/` come from `node shapes.mjs`, which needs `geo/countries-10m.json` from the same place as the 50m file.

Run `sh source/stamp.sh` before each push, so browsers pick up the new files.

Each line is `id|name|opening year|stations`. IDs start with X for express, R for InterCity (shown as IC), N for night, B for borderland and F for sea.

## Notes

The network is fiction. Most lines follow real railway routes from [Natural Earth](https://www.naturalearthdata.com/), towns come from [GeoNames](https://www.geonames.org/) and [Trainline](https://github.com/trainline-eu/stations), and lines that need new track are marked. The timetable is invented: running times come from distance and typical speeds.
