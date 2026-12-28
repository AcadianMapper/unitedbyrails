# United by Rail

One imagined passenger railway for all of Europe: 50 countries, 382 stations and 192 lines, growing from 2030 to 2050.

| Folder | What it is |
|---|---|
| [`map/`](map/) | The network map: lines, trip planner, countries, and views of what Europe needs |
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

Each line is `id|name|opening year|stations`. IDs start with X for express, R for InterCity (shown as IC), N for night, B for borderland and F for sea.

## Notes

The network is fiction. Most lines follow real railway routes from [Natural Earth](https://www.naturalearthdata.com/), and lines that need new track are marked. Journey times are estimates.
