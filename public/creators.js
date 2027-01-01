document.querySelector('.panel').insertAdjacentHTML('beforeend', `
<section id="creators" hidden>
  <h2 style="margin-top:2rem">Your creators</h2>
  <div id="roster"></div>
  <form id="addCreator">
    <label>Name<input name="name" required></label>
    <label>Social handle<input name="handle"></label>
    <label>Niche<input name="niche"></label>
    <label>Followers (optional)<input name="followers" type="number" min="0" max="2000000000"></label>
    <button>Add creator</button>
  </form>
</section>`);

async function loadCreators() {
  const { data, error } = await db.from('creators').select('*').order('created_at');
  if (error) return say(error.message);
  const cards = data.map(c => {
    const card = document.createElement('div');
    card.className = 'preview';
    card.style.marginBottom = '.7rem';
    const title = document.createElement('strong');
    title.textContent = c.name;
    const info = document.createElement('small');
    info.textContent = [c.handle, c.niche, c.followers != null && c.followers.toLocaleString() + ' followers']
      .filter(Boolean).join(', ');
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = async () => {
      if (!confirm('Remove ' + c.name + '?')) return;
      const { error } = await db.from('creators').delete().eq('id', c.id);
      error ? say(error.message) : loadCreators();
    };
    card.append(title, info, remove);
    return card;
  });
  $('roster').replaceChildren(...(cards.length ? cards : ['No creators yet. Add your first one below.']));
}

$('addCreator').onsubmit = async e => {
  e.preventDefault();
  const form = e.target;
  const row = Object.fromEntries(new FormData(form));
  row.followers = row.followers === '' ? null : Number(row.followers);
  const { error } = await db.from('creators').insert(row);
  if (error) return say(error.code === '23503' ? 'Save your agency profile first.' : error.message);
  form.reset();
  say('Creator added.');
  loadCreators();
};

db.auth.onAuthStateChange((event, session) => {
  $('creators').hidden = !session;
  if (!session) $('roster').replaceChildren();
  else setTimeout(loadCreators);
});
