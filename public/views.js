document.head.insertAdjacentHTML('beforeend', `<style>
.off,body:not(.app) #nav{display:none!important}
body.app{display:block}
.app .hero{padding:1rem 1.5rem;min-height:0}
.app .hero>:not(.brand){display:none}
.app main{align-items:flex-start;padding:1.5rem 1rem 3rem}
.app .panel{max-width:46rem}
#nav{flex-wrap:wrap;position:sticky;top:.5rem;z-index:5;margin-bottom:1.5rem}
#nav button{flex:1;width:auto}
.panel section>h2{margin-top:0!important}
</style>`);

const views = [['agency', 'Agency'], ['creators', 'Creators'], ['brands', 'Brands'],
  ['pitch', 'Pitch email'], ['ideas', 'AI ideas']].filter(([id]) => $(id));

const nav = document.createElement('nav');
nav.id = 'nav';
nav.className = 'tabs';
document.querySelector('.panel').prepend(nav);

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function openView(name) {
  say('');
  views.forEach(([id]) => $(id).classList.toggle('off', id !== name));
  [...nav.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name));
  if (!calm) $(name).animate(
    [{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }],
    { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
}

views.forEach(([id, label]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.view = id;
  button.onclick = () => openView(id);
  nav.append(button);
});

db.auth.onAuthStateChange((event, session) => setTimeout(() => {
  const signedIn = !!session;
  if (signedIn === document.body.classList.contains('app')) return;
  const change = () => {
    document.body.classList.toggle('app', signedIn);
    if (signedIn) openView('agency');
  };
  document.startViewTransition && !calm ? document.startViewTransition(change) : change();
}));
