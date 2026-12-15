# Clusterium website

Independent, documentation-first website for [Clusterium](https://github.com/tnqbao/clusterium). Static HTML, CSS and progressive enhancement; no framework, build dependencies, analytics, Kubernetes access, or backend.

![Desktop preview](docs/preview.jpg)

## Run locally

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/. The site also works from a static hosting subdirectory. Host this repository independently of the Clusterium dashboard; no changes to the project's root routes or production cluster are required.

## Verify

```sh
python3 -m unittest discover -s tests -v
node --check site.js
python3 -m pip install playwright==1.65.2
python3 -m playwright install chromium
# With the local server running:
python3 tests/browser_smoke.py
```

## Release provenance

The site documents Clusterium v1.0.0. Screenshot, icon and 13-second simulated rollout recording are copied from the upstream repository at develop commit `e51eb98619c45b12d1a9b850efb716e83cada94e` (PR #52), matching the release documentation. Installation examples and references are pinned to v1.0.0. The public /test gallery is external and uses sample data. No live dashboard or production APIs are embedded.

No software license is asserted here on behalf of the upstream project. Refer to the upstream repository for its terms. This site does not alter the upstream project's licensing.

When upgrading, review upstream README, install guide, release assets, demo and security notes together.
