document.querySelector('.panel').insertAdjacentHTML('beforeend', `
<section id="brands" hidden>
  <h2 style="margin-top:2rem">Target brands</h2>
  <div id="brandList"></div>
  <form id="addBrand">
    <label>Brand name<input name="name" required></label>
    <label>Creator niches that fit<input name="niche" placeholder="e.g. healthy cooking" required></label>
    <label>Contact email (optional)<input name="contact_email" type="email"></label>
    <button>Add brand</button>
  </form>
</section>`);

const words = text => (text || '').toLowerCase().split(/[^\p{L}]+/u)
  .filter(w => w.length > 2 && !['and', 'the', 'for'].includes(w));

async function loadBrands() {
  $('brands').hidden = $('creators').hidden;
  if ($('brands').hidden) return $('brandList').replaceChildren();
  const [b, c] = await Promise.all([
    db.from('brands').select('*').order('created_at'),
    db.from('creators').select('name, niche')
  ]);
  if (b.error || c.error) return say((b.error || c.error).message);
  const cards = b.data.map(brand => {
    const matches = c.data.map(creator => ({
      name: creator.name,
      shared: [...new Set(words(creator.niche))].filter(w => words(brand.niche).includes(w))
    })).filter(m => m.shared.length).sort((x, y) => y.shared.length - x.shared.length);

    const card = document.createElement('div');
    card.className = 'preview';
    card.style.marginBottom = '.7rem';
    const title = document.createElement('strong');
    title.textContent = brand.name;
    const info = document.createElement('small');
    info.textContent = [brand.niche, brand.contact_email].filter(Boolean).join(' | ');
    const fit = document.createElement('p');
    fit.textContent = matches.length
      ? 'Fits: ' + matches.map(m => `${m.name} (${m.shared.join(', ')})`).join('; ')
      : 'No matching creator yet.';
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = async () => {
      if (!confirm('Remove ' + brand.name + '?')) return;
      const { error } = await db.from('brands').delete().eq('id', brand.id);
      error ? say(error.message) : loadBrands();
    };
    card.append(title, info, fit, remove);
    return card;
  });
  $('brandList').replaceChildren(...(cards.length ? cards : ['No brands yet.']));
}

$('addBrand').onsubmit = async e => {
  e.preventDefault();
  const form = e.target;
  const { error } = await db.from('brands').insert(Object.fromEntries(new FormData(form)));
  if (error) return say(error.message);
  form.reset();
  say('Brand added.');
  loadBrands();
};

new MutationObserver(loadBrands).observe($('roster'), { childList: true });
