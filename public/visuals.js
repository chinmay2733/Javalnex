document.head.insertAdjacentHTML('beforeend', `<style>
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem}
.preview{position:relative;transition:transform .3s,box-shadow .3s;background:radial-gradient(12rem at var(--x,80%) var(--y,0%),#3b8f86,transparent),linear-gradient(135deg,#12343b,#1c5054)}
.preview:hover{transform:translateY(-4px);box-shadow:0 18px 30px -16px #000a}
.stats b{display:block;font:800 2.4rem 'Bricolage Grotesque',sans-serif}
.map{max-height:none!important;margin:.5rem 0}
.map path{transition:opacity .3s}
.map.picking path:not(.on){opacity:.12}
.bar{height:10px;border-radius:9px;margin:.3rem 0 .9rem;background:linear-gradient(90deg,#70d6bd,#e6c584);transform-origin:left;animation:grow 1s cubic-bezier(.2,.7,.2,1)}
@keyframes grow{from{transform:scaleX(0)}}
</style>`);

document.querySelector('.panel').insertAdjacentHTML('beforeend', `
<section id="home" class="off">
  <h2>Overview</h2>
  <div class="stats">
    <div class="preview"><b id="nC">0</b>Creators</div>
    <div class="preview"><b id="nB">0</b>Brands</div>
    <div class="preview"><b id="nM">0</b>Matches</div>
  </div>
  <h2 style="margin-top:1.5rem">Match map</h2>
  <small>Tap a creator or brand to trace its matches.</small>
  <div id="map"></div>
  <h2>Creator reach</h2>
  <div id="bars"></div>
</section>`);

const make = (tag, attrs = {}, text) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (text) el.textContent = text;
  return el;
};

function count(id, end) {
  const start = performance.now();
  const step = now => {
    const t = Math.max(0, Math.min((now - start) / 900, 1));
    $(id).textContent = Math.round(end * t);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

async function draw() {
  const [c, b] = await Promise.all([
    db.from('creators').select('*').order('created_at'),
    db.from('brands').select('*').order('created_at')
  ]);
  if (c.error || b.error) return say((c.error || b.error).message);
  const links = [];
  c.data.forEach((x, i) => b.data.forEach((y, j) => {
    if (words(x.niche).some(w => words(y.niche).includes(w))) links.push([i, j]);
  }));
  count('nC', c.data.length);
  count('nB', b.data.length);
  count('nM', links.length);

  const rows = Math.min(8, Math.max(c.data.length, b.data.length, 1));
  const svg = make('svg', { viewBox: `0 0 360 ${rows * 60}`, class: 'flow map' });
  const lines = links.filter(([i, j]) => i < 8 && j < 8).map(([i, j]) => {
    const y1 = i * 60 + 30, y2 = j * 60 + 30;
    const path = make('path', { d: `M120 ${y1}C180 ${y1} 180 ${y2} 240 ${y2}` });
    svg.append(path);
    return { i, j, path };
  });
  [[c.data, 10, 'i'], [b.data, 240, 'j']].forEach(([list, x, side]) =>
    list.slice(0, 8).forEach((item, n) => {
      const g = make('g', { class: 'node', tabindex: 0 });
      g.append(make('rect', { x, y: n * 60 + 10, width: 110, height: 40, rx: 20 }),
        make('text', { x: x + 55, y: n * 60 + 34 }, item.name.slice(0, 18)));
      g.onclick = g.onfocus = () => {
        svg.classList.add('picking');
        lines.forEach(l => l.path.classList.toggle('on', l[side] === n));
      };
      svg.append(g);
    }));
  $('map').replaceChildren(c.data.length || b.data.length ? svg : 'Add creators and brands to see your map.');

  const max = Math.max(1, ...c.data.map(x => x.followers || 0));
  $('bars').replaceChildren(...c.data.filter(x => x.followers != null).flatMap(x => {
    const label = document.createElement('div');
    label.textContent = `${x.name}: ${x.followers.toLocaleString()}`;
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.width = Math.max(3, x.followers / max * 100) + '%';
    return [label, bar];
  }));
}

views.unshift(['home', 'Overview']);
const tab = document.createElement('button');
tab.type = 'button';
tab.textContent = 'Overview';
tab.dataset.view = 'home';
tab.onclick = () => { openView('home'); draw(); };
$('nav').prepend(tab);

document.addEventListener('pointermove', e => {
  const card = e.target.closest('.preview');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--x', e.clientX - box.left + 'px');
  card.style.setProperty('--y', e.clientY - box.top + 'px');
});
