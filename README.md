# Dispatches on Power: From Kabul to Reykjavík

An interactive travel notebook about gender equality (UN Sustainable Development Goal 5). One narrator
comes home from five countries and lays the papers on the table. Sheets can be picked up, opened,
painted on, cut and stamped, and much of the art is generated in code, so it changes from visit to visit.

**Live site: https://nghiaphanminh.github.io/Spec-1-A2/**

Group project for COMM2754, RMIT University Vietnam, 2026.

## Who made what

| Page | By | Its generative piece |
| --- | --- | --- |
| [Afghanistan](https://nghiaphanminh.github.io/Spec-1-A2/#afghanistan) | Nguyen Tuong Lam (group leader) | *Palimpsest*, a postcard you paint yourself |
| [India](https://nghiaphanminh.github.io/Spec-1-A2/#india) | Phan Le Phuong Uyen | *Blending in*, women hidden in a saree's pattern, and *Find her under the sky*, a Diwali night |
| [Vietnam](https://nghiaphanminh.github.io/Spec-1-A2/#vietnam) | Nguyen Hoang Tue Minh | *From the door to the kitchen*, a floor of old tiles |
| [America](https://nghiaphanminh.github.io/Spec-1-A2/#america) | Phan Minh Nghia | *What the Ink Cannot Erase*, painted over a typewriter |
| [Iceland](https://nghiaphanminh.github.io/Spec-1-A2/#iceland) | Nguyen Huynh Hanh Nhi | a lake under the northern lights |

And for the whole site:

| Shared part | By |
| --- | --- |
| Layout | Nguyen Tuong Lam, Phan Minh Nghia |
| Flow, interaction and navigation | Nguyen Tuong Lam |
| Assets | Nguyen Hoang Tue Minh, Nguyen Huynh Hanh Nhi |

## Where things are

```
index.html          the page itself; loads everything below
style.css           the look of the whole site
publication.js      builds the pages and puts the sheets on the desk
articles.js         the text of the articles

countries/          one folder for each country: its code, and its pictures in images/
  afghanistan/        paint-it-yourself/  the painting postcard and its generators
  america/
  iceland/            aurora/             the lake
  india/              a page of its own, shown inside the site
  vietnam/            kitchen-floor/      the tile floor

custom/             code that several pages share: sounds, world map, passport,
                    sheet viewer, highlighter, torn edges, background
  asset-kit/          our p5.js sketch that made the paper pieces
images/             pictures that several pages share: tags, notes, stamps
sounds/             every sound
  paper/              clicks, dragging and opening paper, on every page
  tools/              scissors, stamps, tape, highlighter, pencil, brush
  iceland/ india/ vietnam/    heard only on that country's page
fonts/              every font of the site

groupdocumentation/ the group's design document and its editor
archive/            files no page uses any more, kept in case we want them back
```

## Run it on your computer

Nothing to install or build, but the page has to come from a web server; opening `index.html` by
double click leaves some pieces out. With Python installed, in this folder:

```
python -m http.server 8000
```

then open http://localhost:8000. You need to be online: p5.js, two fonts and the world map's outlines come
from a CDN, and India's page takes its shared scripts from the live site.

## Change something

1. **Pull first.** Several of us push to `main`.
2. **Put the file where it belongs.** A picture for one country goes in `countries/<country>/images/`,
   one that several use in `images/`. A sound always goes in `sounds/`.
3. **Raise its `?v=` number** when you change a script or a stylesheet, or browsers keep the old one.
   Most numbers are in `index.html`.
4. **Push to `main`.** GitHub Pages publishes it in about a minute; then look at the live page.

Leave `custom/` and `fonts/` where they are: India's page calls them by their full address.

Still to be recorded for Vietnam's tile floor: `paper.mp3`, `tape.mp3`, `sweep.mp3` and `dishes.mp3`.
Saved under those names in `sounds/vietnam/`, they play by themselves; until then they are skipped.

## Credits

- [p5.js](https://p5js.org) for the sketches; map data from [world-atlas](https://github.com/topojson/world-atlas) and [us-atlas](https://github.com/topojson/us-atlas)
- Fonts: Darker Grotesque ([licence](fonts/OFL.txt)), IM Fell English, Reenie Beanie, Kiya Handwrite
- *From the door to the kitchen* is free software under the GNU GPL, version 3 or later
- The group's references and working process are in [the design document](groupdocumentation/Group-Design-Document-Shared.md)
