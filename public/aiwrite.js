$('write').textContent = 'Write with AI';
$('write').onclick = async () => {
  if (!$('pBrand').value || !$('pCreator').value) return alert('Add a brand and a creator first.');
  $('write').disabled = true;
  $('write').textContent = 'Writing...';
  try {
    const { data: { session } } = await db.auth.getSession();
    const r = await fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token },
      body: JSON.stringify({ brandId: $('pBrand').value, creatorId: $('pCreator').value })
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error);
    $('subject').value = out.subject;
    $('body').value = out.body;
  } catch (err) {
    alert(err.message);
  }
  $('write').disabled = false;
  $('write').textContent = 'Write with AI';
};
