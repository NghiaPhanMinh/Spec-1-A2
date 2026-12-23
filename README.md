# Dispatches on Power

The live site: https://nghiaphanminh.github.io/Spec-1-A2/

## Where things are

| Folder or file | What is in it |
| --- | --- |
| `index.html` | the page itself; loads everything below |
| `style.css`, `publication.js`, `articles.js` | the look, the pages and the articles of the whole site |
| `countries/` | one folder for each country: its code, with its pictures in `images/` |
| `custom/` | code that several pages share: sounds, map, passport, viewer, torn edges; `asset-kit/` is our p5.js sketch for the paper pieces |
| `images/` | pictures that several pages share: tags, notes, stamps |
| `sounds/` | every sound |
| `fonts/` | every font |
| `groupdocumentation/` | the group's design document (unlisted page) |
| `archive/` | files no page uses any more, kept in case we want them back |

### countries/

- `afghanistan/` – `paint-it-yourself/` holds the painting postcard and its generators
- `america/`
- `iceland/` – `aurora/` holds the lake under the northern lights
- `india/` – a page of its own, shown inside the site
- `vietnam/` – `kitchen-floor/` holds the generative tile floor

### sounds/

- `paper/` – clicks, dragging and opening paper, on every page
- `tools/` – scissors, stamps, tape, highlighter, pencil, brush
- `iceland/`, `india/`, `vietnam/` – heard only on that country's page

## Adding a file

- A picture for one country goes in `countries/<country>/images/`; one used by several goes in `images/`.
- A sound always goes in `sounds/`.
- Raise the `?v=` number in `index.html` when you change a script or a stylesheet, so browsers load the new one.
- `custom/` and `fonts/` keep their names: India's page and the group document point to them by full address.
