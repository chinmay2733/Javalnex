document.head.insertAdjacentHTML('beforeend', `<style>
body.app{background:radial-gradient(50rem at 100% 0,#70d6bd26,transparent),var(--bg)}
.app .hero{display:none}
.app main{display:block;padding:1.5rem 1rem 3rem}
.app .panel{max-width:64rem;margin:auto;padding:0;background:none;border:0;box-shadow:none;animation:none}
.app #agency,.app .panel>section{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:1.8rem;box-shadow:0 30px 60px -40px #000a}
.app .panel>#home{background:none;border:0;box-shadow:none;padding:0}
#nav svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#nav button{display:flex;align-items:center;justify-content:center;gap:.6rem}
.banner{position:relative;overflow:hidden;border-radius:28px;padding:2.5rem 2rem;margin-bottom:1rem;color:#fff;background:linear-gradient(120deg,#0b252b,#1f6a66,#0f3a41);background-size:200%;animation:sheen 8s ease-in-out infinite alternate}
.banner h2{font-size:clamp(2rem,4vw,3.2rem);margin:0 0 .5rem}
.banner button{width:auto;margin-right:.6rem;background:#fff;color:#0f2d34}
.banner>svg{position:absolute;right:-2rem;top:-3rem;width:18rem;opacity:.35;animation:spin 30s linear infinite}
.banner>:not(svg){position:relative}
#home .stats .preview{min-height:8rem;border-radius:22px;border:1px solid #70d6bd55}
@keyframes spin{to{transform:rotate(360deg)}}
@media(min-width:800px){
.app main{padding-left:15rem;padding-right:2rem}
.app #nav{position:fixed;inset:0 auto 0 0;width:13rem;margin:0;border-radius:0;border:0;flex-direction:column;justify-content:flex-start;padding:1.5rem .8rem;background:#0b252b}
.app #nav::before{content:"Javal Next";color:#fff;font:800 1.4rem 'Bricolage Grotesque',sans-serif;padding:0 .6rem 1.5rem}
.app #nav button{flex:none;width:100%;justify-content:flex-start;padding:.85rem;color:#b5cfcc}
.app #nav button[aria-pressed=true]{background:#70d6bd;color:#0b252b}
}
</style>`);

const icons = {
  home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  agency: 'M4 21V4h11v17M15 10h5v11M2 21h20M8 8h3M8 12h3',
  creators: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0',
  brands: 'M3 12V3h9l9 9-9 9zM8 8h.01',
  pitch: 'M3 6h18v12H3zM3 7l9 7 9-7',
  ideas: 'M12 3l2.5 6.5L21 12l-6.500 2.5L12 21l-2.500-6.500L3 12l6.500-2.500z'
};
[...$('nav').children].forEach(b => b.insertAdjacentHTML('afterbegin',
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[b.dataset.view]}"/></svg>`));

$('home').querySelector('h2').outerHTML = `
<div class="banner">
  <svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#e6c584">
    <circle cx="100" cy="100" r="90" stroke-dasharray="4 10"/><circle cx="100" cy="100" r="62"/>
    <circle cx="100" cy="38" r="8" fill="#70d6bd"/><circle cx="190" cy="100" r="6" fill="#e6c584"/>
  </svg>
  <h2 id="hello">Welcome</h2>
  <p>Your creators, brands and pitches in one place.</p>
  <button type="button" data-go="creators">Add a creator</button>
  <button type="button" data-go="brands">Add a brand</button>
</div>`;

const plainOpen = openView;
let landing = true;
openView = name => {
  if (landing && name === 'agency') name = 'home';
  landing = false;
  plainOpen(name);
  if (name !== 'home') return;
  draw();
  db.from('agencies').select('name').maybeSingle().then(({ data }) =>
    $('hello').textContent = data ? 'Welcome, ' + data.name : 'Welcome');
};
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openView(b.dataset.go));
db.auth.onAuthStateChange((event, session) => { if (!session) landing = true; });
