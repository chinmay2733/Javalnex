document.head.insertAdjacentHTML('beforeend', `<style>
.writing #subject,.writing #body{background:linear-gradient(100deg,transparent 30%,#70d6bd33 50%,transparent 70%) var(--card);background-size:250% 100%;animation:shimmer 1.4s linear infinite}
@keyframes shimmer{from{background-position:100% 0}to{background-position:-150% 0}}
</style>`);

$('write').textContent = 'Write with AI';
$('write').onclick = async () => {
  const brandId = $('pBrand').value, creatorId = $('pCreator').value;
  if (!brandId || !creatorId) return alert('Add a brand and a creator first.');

  const button = $('write');
  button.disabled = true;
  $('pitch').classList.add('writing');
  const start = Date.now();
  const tick = () => button.textContent = `Crafting your pitch (${Math.round((Date.now() - start) / 1000)}s)`;
  tick();
  const timer = setInterval(tick, 1000);

  const request = async () => {
    const { data: { session } } = await db.auth.getSession();
    const r = await fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token },
      body: JSON.stringify({ brandId, creatorId }),
      signal: AbortSignal.timeout(50000)
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error);
    return out;
  };

  try {
    const out = await request().catch(request);
    if ($('pBrand').value === brandId && $('pCreator').value === creatorId) {
      $('subject').value = out.subject;
      $('body').value = out.body;
    }
  } catch (err) {
    console.error(err);
    alert("We couldn't finish your draft just now. Please try again in a minute.");
  }

  clearInterval(timer);
  $('pitch').classList.remove('writing');
  button.disabled = false;
  button.textContent = 'Write with AI';
};
