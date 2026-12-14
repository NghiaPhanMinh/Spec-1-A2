/* Gives an element the uneven edge of torn or hand-cut paper, at any size.
   tornEdge(element, depth) returns a function that stops following its size.
   A shadow has to go on the parent, as filter:drop-shadow(), because the edge clips it. */
function tornEdge(el, depth = 2.5, step = 11) {
  const wobble = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const start = Math.random() * 1000 | 0;
  const observer = new ResizeObserver(() => {
    const w = el.offsetWidth, h = el.offsetHeight, points = [];
    const inset = n => (depth * (.35 * wobble(start + n) + .65 * wobble(start + Math.floor(n / 5) * 7))).toFixed(1);
    const across = Math.max(2, Math.round(w / step)), down = Math.max(2, Math.round(h / step));
    for (let i = 0; i < across; i++) points.push(`${(w * i / across).toFixed(1)}px ${inset(i)}px`);
    for (let i = 0; i < down; i++) points.push(`calc(100% - ${inset(i + 2000)}px) ${(h * i / down).toFixed(1)}px`);
    for (let i = across; i > 0; i--) points.push(`${(w * i / across).toFixed(1)}px calc(100% - ${inset(i + 5000)}px)`);
    for (let i = down; i > 0; i--) points.push(`${inset(i + 9000)}px ${(h * i / down).toFixed(1)}px`);
    el.style.clipPath = `polygon(${points})`;
  });
  observer.observe(el);
  return () => observer.disconnect();
}