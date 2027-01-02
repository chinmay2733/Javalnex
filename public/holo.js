document.head.insertAdjacentHTML('beforeend', `<style>
body::before{content:"";position:fixed;left:-50%;right:-50%;bottom:-10%;height:55vh;z-index:-1;pointer-events:none;
background:repeating-linear-gradient(90deg,#70d6bd55 0 1px,transparent 1px 60px),repeating-linear-gradient(#70d6bd55 0 1px,transparent 1px 60px);
transform:perspective(400px) rotateX(62deg);mask:linear-gradient(transparent,#000);animation:floor 3s linear infinite}
.app #agency,.app .panel>section:not(#home),body:not(.app) .panel{position:relative}
.app #agency::before,.app .panel>section:not(#home)::before,body:not(.app) .panel::before,.preview::before,.banner::before{
content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;
background:linear-gradient(120deg,#70d6bd,#8fb8ff,#d9a7ff,#e6c584,#70d6bd);background-size:300%;animation:foil 6s linear infinite;
mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.preview{transform-style:preserve-3d;transition:transform .15s,box-shadow .3s}
.preview::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:screen;opacity:.18;
background:linear-gradient(115deg,transparent 20%,#8fb8ff 40%,#d9a7ff 50%,#70d6bd 60%,transparent 80%);background-size:250%;background-position:var(--x,0) 0}
.preview b{transform:translateZ(30px);text-shadow:0 0 18px #70d6bd}
.banner>.holo{position:absolute;right:3rem;top:50%;width:12rem;height:12rem;margin-top:-6rem;transform-style:preserve-3d;animation:orb 14s linear infinite}
.holo i{position:absolute;inset:0;border-radius:50%;border:2px solid #70d6bd;box-shadow:0 0 18px #70d6bd,inset 0 0 18px #8fb8ff}
.holo i:nth-child(2){transform:rotateY(60deg);border-color:#d9a7ff}
.holo i:nth-child(3){transform:rotateY(120deg);border-color:#8fb8ff}
.holo i:nth-child(4){transform:rotateX(75deg);border-color:#e6c584}
@media(max-width:700px){.banner>.holo{opacity:.25;right:-2rem}}
@keyframes foil{to{background-position:300%}}
@keyframes floor{to{background-position:0 60px}}
@keyframes orb{from{transform:rotateX(-20deg) rotateY(0)}to{transform:rotateX(-20deg) rotateY(360deg)}}
</style>`);

document.querySelector('.banner > svg')?.remove();
document.querySelector('.banner')?.insertAdjacentHTML('beforeend',
  '<div class="holo" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let tilted;
  const flat = () => { if (tilted) tilted.style.transform = ''; tilted = null; };
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.preview');
    if (card !== tilted) flat();
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - .5;
    const y = (e.clientY - box.top) / box.height - .5;
    card.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 14}deg) scale(1.02)`;
    tilted = card;
  });
  ['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, flat));
}
