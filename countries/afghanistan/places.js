/* =========================================================================
   EIGHT PLACES FOR FOUR FRAMES  (Afghanistan's desk)

   Paintings kept from the Palimpsest studio (countries/afghanistan/images/places/). Every time the
   page is opened, four of them are dealt into the four frames on the desk, never the
   same one twice. Each brings its own words, in the voice of the postcard's
   (countries/afghanistan/paint-it-yourself/narrative.js), and a frame in a colour taken from the picture.
   They are prints, not postcards: there is no back to turn to.

     deal(assets)          gives every asset marked place:true a painting
     show(dialog, place)   its words and notes, in the open viewer; returns a function
                           that lays the notes out again when the size changes
     clear(dialog)         takes them away, before another sheet is shown

   A place: no, name    the line under the title
            tone        the colour of its frame
            theme, mood, text   the reading beside it
            notes       [side of the picture, [x, y] it points at (0 to 1 across and down), words]
   ========================================================================= */
const afghanPlaces = (() => {
  const PLACES = [
    { file: 'forest-206673', no: 206673, name: 'a misted wood, in flower', tone: '#87937F',
      theme: 'What the mist keeps', mood: 'where no one is looking',
      text: 'The mist has taken the far side of this wood, and the trees go on standing in it. Much of the resistance is like this: lessons behind a closed door, news passed on without a name. Not being seen is what lets it last.',
      notes: [
        ['top', [.535, .4], 'The palest trunks were painted first. They have almost gone, and everything nearer stands on them.'],
        ['left', [.275, .5], 'It leans, and it has not fallen. Its roots were here long before the mist.'],
        ['bottom', [.77, .78], 'The brightest flowers grow low, close to you, where a passer-by would not think to look.']] },
    { file: 'forest-378512', no: 378512, name: 'a deep thicket, before rain', tone: '#734358',
      theme: 'Collective strength', mood: 'under a heavy sky',
      text: 'There is hardly any open ground left here. White, plum and rose crowd into one another until no single stem can be pulled out without moving the rest. A movement holds in the same way: by being too closely woven to take apart.',
      notes: [
        ['top', [.6, .24], 'Two branches reach in from either side and almost meet. The space between them is where the light gets through.'],
        ['left', [.1, .42], 'Blossom on an old branch: this year\'s voices, carried by those who spoke before.'],
        ['bottom', [.42, .8], 'White beside plum beside rose. None of them gives up its colour to stand with the others.']] },
    { file: 'forest-472173', no: 472173, name: 'a dry wood, in autumn', tone: '#823730',
      theme: 'Enduring a bare season', mood: 'at the end of the year',
      text: 'The grass has dried and the leaves are turning, and two boughs are still red. A hard season takes a great deal: schools, work, the sound of a voice in the street. It has not taken everything, and what stays is all the easier to see.',
      notes: [
        ['top', [.41, .24], 'A bough that kept its colour. The eye goes to it first, as it goes to the one who speaks.'],
        ['right', [.875, .48], 'Two trunks lean across each other. Either might have come down alone.'],
        ['bottom', [.46, .655], 'Small red flowers, scattered far apart, all the same red. They belong to one another without touching.']] },
    { file: 'forest-700779', no: 700779, name: 'an open clearing, in gold light', tone: '#C3AD5D',
      theme: 'An opening, made by many', mood: 'in a low light',
      text: 'The trees draw back on both sides, and the light comes in between them. An opening like this does not stay open by itself. It is there because someone keeps it: a father who says yes, a teacher who comes back the next day, a girl who takes her seat.',
      notes: [
        ['top', [.57, .22], 'Nothing is painted here but light. It is the emptiest part of the picture, and the reason for the rest of it.'],
        ['right', [.835, .42], 'The nearest tree bends over the clearing, like someone keeping watch at a door.'],
        ['bottom', [.3, .77], 'The flowers have already come into the open. They did not wait for the whole sky to clear.']] },
    { file: 'place-108981', no: 108981, name: 'a field below the mountains', tone: '#7890AD',
      theme: 'What stands in the way', mood: 'under a clear sky',
      text: 'The mountains fill the horizon, and they will not move soon. But look at how pale they are, and how strong the field is in front of them. The obstacle is old and very large. What is growing at its feet is alive.',
      notes: [
        ['top', [.42, .42], 'The mountains: a single wash of grey. Immovable, and painted with less care than any one of the flowers.'],
        ['right', [.89, .55], 'One tree at the edge of the field, with nothing near it to lean on.'],
        ['bottom', [.33, .78], 'Each flower is two or three touches of the brush. Together they draw a line from one side to the other.']] },
    { file: 'place-191811', no: 191811, name: 'a meadow, seen through grass', tone: '#857F4B',
      theme: 'Seeing through', mood: 'from a hiding place',
      text: 'Someone is crouching here, looking out between tall blades of grass. It is how the world is seen through the mesh of a chadari: narrowed and cut into strips, and still there. What stands before the eyes is not the end of the view.',
      notes: [
        ['top', [.665, .22], 'A tree in the open, in full light. It can be seen from here. It cannot yet be reached.'],
        ['left', [.13, .4], 'Blades right at the eye. They hide the one who is looking as much as they hide the view.'],
        ['bottom', [.69, .86], 'White flowers in the shadow of the grass, on this side of it. Something grows here too.']] },
    { file: 'place-327526', no: 327526, name: 'treetops, from high above', tone: '#AEBDBE',
      theme: 'The path already walked', mood: 'seen from above',
      text: 'From up here the trees are only small clouds of leaf, and what holds the picture together is the path. No one drew it. It was worn into the ground by many feet, over many years, by people who could not see how far it would go.',
      notes: [
        ['top', [.41, .2], 'Further off the path fades into the light. That part has yet to be walked.'],
        ['left', [.2, .26], 'A flowering branch close to the eye: whoever is looking down is held up by a tree as well.'],
        ['bottom', [.585, .68], 'It turns, and turns back, and goes on. Hardly any way forward has been a straight one.']] },
    { file: 'place-923716', no: 923716, name: 'a red field, after the storm', tone: '#BE847F',
      theme: 'Small acts, gathered', mood: 'as the sky opens',
      text: 'No single flower changes a field. Here there are so many that the ground itself has turned red. A song, a painted wall, a face covered in front of a camera: each is easy to overlook, until there are too many to look past.',
      notes: [
        ['top', [.45, .38], 'The cloud parts just above the trees. It did not open all at once.'],
        ['left', [.18, .25], 'The same red, high up and close to you. What begins on one branch is found again across the field.'],
        ['bottom', [.62, .8], 'From here you can no longer count them. That is the point of a field.']] },
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  function deal(assets) {
    const pack = PLACES.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    assets.filter(a => a.place).forEach((a, i) => {
      const place = pack[i % pack.length];
      Object.assign(a, { place, tone: place.tone, image: `countries/afghanistan/images/places/${place.file}.jpg`, alt: `A painted place: ${place.name}` });
    });
  }

  function clear(dialog) {
    dialog.classList.remove('place-view');
    dialog.querySelectorAll('.place-notes, .place-story').forEach(e => e.remove());
  }

  function show(dialog, place) {
    const stage = dialog.querySelector('.stage'), exhibit = dialog.querySelector('.exhibit');
    dialog.classList.add('place-view');
    dialog.querySelector('.which').textContent = `Place no. ${place.no}: ${place.name}`;
    const story = document.createElement('div');
    story.className = 'pc-story place-story';
    story.innerHTML = `<p class="pc-theme">${place.theme}<i>${place.mood}</i></p><p class="pc-tale">${place.text}</p><ol class="pc-key" aria-label="Notes on this painting"></ol>`;
    dialog.querySelector('.words').after(story);
    const layer = document.createElement('div');
    layer.className = 'pc-notes place-notes' + (still.matches ? '' : ' fresh');
    layer.setAttribute('aria-hidden', 'true');
    stage.append(layer);
    return () => layout(stage, exhibit, layer, story.querySelector('.pc-key'), place);
  }

  // The notes in the margins round the picture, each with a thin arrow to what it is about. Where the
  // margins are too narrow for them (a phone), numbers on the picture and the notes under its story.
  function layout(stage, exhibit, layer, key, place) {
    const W = stage.clientWidth, H = stage.clientHeight, img = exhibit.querySelector('img');
    if (!W || !img) return;
    exhibit.style.width = W >= 620 ? '68%' : '';
    if (W < 620) exhibit.style.width = '94%';
    layer.replaceChildren(); key.replaceChildren();
    const w = exhibit.offsetWidth, h = exhibit.offsetHeight, l = (W - w) / 2, t = (H - h) / 2;
    const lean = (parseFloat(getComputedStyle(exhibit).rotate) || 0) * Math.PI / 180, tilt = Math.abs(Math.sin(lean)) * w / 2;
    const targets = place.notes.map(([, [x, y]]) => {          // on the stage, turned as the picture is
      const dx = img.offsetLeft + x * img.offsetWidth - w / 2, dy = img.offsetTop + y * img.offsetHeight - h / 2;
      return [W / 2 + dx * Math.cos(lean) - dy * Math.sin(lean), H / 2 + dx * Math.sin(lean) + dy * Math.cos(lean)];
    });
    const gap = 10, boxes = [];
    let fits = W >= 620;
    if (fits) place.notes.forEach(([side, , text], i) => {
      const across = side === 'top' || side === 'bottom', [tx, ty] = targets[i];
      const el = document.createElement('p');
      el.className = 'pc-note ' + side; el.textContent = text;
      const nw = across ? Math.min(340, w * .5) : l - gap * 2;
      el.style.width = nw + 'px';
      layer.append(el);
      const nh = el.offsetHeight, edge = across ? tilt * .6 : 0;
      const x = across ? Math.max(l, Math.min(l + w - nw, tx - nw / 2)) : side === 'left' ? l - gap - nw : l + w + gap;
      const y = across ? (side === 'top' ? t - edge - gap - nh : t + h + edge + gap) : Math.max(t, Math.min(t + h - nh, ty - nh / 2));
      const over = 40;                                         // a note may stand a little outside the stage, never outside the window
      if (y < -over || y + nh > H + over || nh > h) fits = false;
      Object.assign(el.style, { left: x + 'px', top: y + 'px' });
      boxes.push({ side, x, y, nw, nh, to: targets[i] });
    });
    if (!fits) {
      layer.replaceChildren();
      place.notes.forEach(([, , text], i) => {
        const mark = document.createElement('span'), li = document.createElement('li');
        mark.className = 'pc-mark'; mark.textContent = i + 1;
        Object.assign(mark.style, { left: targets[i][0] + 'px', top: targets[i][1] + 'px' });
        layer.append(mark);
        li.textContent = text; key.append(li);
      });
      return;
    }
    const ns = 'http://www.w3.org/2000/svg', leads = document.createElementNS(ns, 'svg');
    leads.setAttribute('class', 'pc-leads');
    leads.setAttribute('viewBox', `0 0 ${W} ${H}`);
    boxes.forEach(({ side, x, y, nw, nh, to: [tx, ty] }, i) => {
      const within = (v, a, b) => Math.max(a, Math.min(b, v));
      const [fx, fy] = side === 'top' ? [within(tx, x + 14, x + nw - 14), y + nh + 3] : side === 'bottom' ? [within(tx, x + 14, x + nw - 14), y - 3]
        : side === 'left' ? [x + nw + 3, within(ty, y + 8, y + nh - 8)] : [x - 3, within(ty, y + 8, y + nh - 8)];
      const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy) || 1, bend = Math.min(26, len * .12) * (i % 2 ? 1 : -1);
      const cx = (fx + tx) / 2 - dy / len * bend, cy = (fy + ty) / 2 + dx / len * bend, end = Math.atan2(ty - cy, tx - cx);
      const head = a => `${(tx - 7 * Math.cos(end + a)).toFixed(1)} ${(ty - 7 * Math.sin(end + a)).toFixed(1)}`, tip = `${tx.toFixed(1)} ${ty.toFixed(1)}`;
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', `M${fx.toFixed(1)} ${fy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tip} M${head(-.45)} L${tip} L${head(.45)}`);
      path.style.setProperty('--len', Math.ceil(len * 1.2 + 20));
      leads.append(path);
    });
    layer.append(leads);
  }

  return { deal, show, clear, PLACES };
})();
