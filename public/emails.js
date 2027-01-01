document.querySelector('.panel').insertAdjacentHTML('beforeend', `
<section id="pitch" hidden>
  <h2 style="margin-top:2rem">Pitch email</h2>
  <label>Brand<select id="pBrand"></select></label>
  <label>Creator<select id="pCreator"></select></label>
  <button type="button" id="write">Write draft</button>
  <label>Subject<input id="subject"></label>
  <label>Message<textarea id="body" rows="12"></textarea></label>
  <button type="button" id="send">Open in email app</button>
</section>`);
document.querySelectorAll('#pitch select').forEach(s =>
  s.style.cssText = 'width:100%;font:inherit;padding:.8rem;border-radius:10px');

let brandRows = [], creatorRows = [];

async function fillPitch() {
  $('pitch').hidden = $('creators').hidden;
  $('subject').value = $('body').value = '';
  if ($('pitch').hidden) return;
  const [b, c] = await Promise.all([
    db.from('brands').select('*').order('name'),
    db.from('creators').select('*').order('name')
  ]);
  if (b.error || c.error) return say((b.error || c.error).message);
  brandRows = b.data;
  creatorRows = c.data;
  $('pBrand').replaceChildren(...brandRows.map(x => new Option(x.name, x.id)));
  $('pCreator').replaceChildren(...creatorRows.map(x => new Option(x.name, x.id)));
}

$('write').onclick = () => {
  const brand = brandRows.find(x => x.id === $('pBrand').value);
  const creator = creatorRows.find(x => x.id === $('pCreator').value);
  if (!brand || !creator) return say('Add a brand and a creator first.');
  const agency = $('name').value.trim();
  const details = [
    creator.niche && 'Focus: ' + creator.niche,
    creator.handle && 'Handle: ' + creator.handle,
    creator.followers != null && 'Followers: ' + creator.followers.toLocaleString()
  ].filter(Boolean).join('\n');
  $('subject').value = `Creator partnership idea for ${brand.name}`;
  $('body').value = `Hi ${brand.name} team,

I'm reaching out from ${agency}. We represent ${creator.name}, who we think could suit a collaboration with you.

${details}

Would you be open to a short call to discuss it?

If you'd rather not hear from us, just reply and we won't email again.

Best regards,
${agency}`;
};

$('send').onclick = () => {
  if (!$('body').value) return say('Write a draft first.');
  const brand = brandRows.find(x => x.id === $('pBrand').value);
  location.href = `mailto:${encodeURI(brand?.contact_email || '')}?subject=${encodeURIComponent($('subject').value)}&body=${encodeURIComponent($('body').value)}`;
};

$('pBrand').onchange = $('pCreator').onchange = () => $('subject').value = $('body').value = '';
new MutationObserver(fillPitch).observe($('brandList'), { childList: true });
