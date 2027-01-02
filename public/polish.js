document.head.insertAdjacentHTML('beforeend', `<style>
#msg{display:none!important}
#toasts{position:fixed;right:1rem;bottom:1rem;z-index:99;display:grid;gap:.5rem;max-width:min(22rem,90vw)}
.toast{background:#0f2d34;color:#fff;border:1px solid #70d6bd;border-radius:14px;padding:.9rem 1.1rem;box-shadow:0 16px 30px -12px #000a;animation:rise .35s ease}
.steps{display:grid;gap:.5rem;margin:1.5rem 0}
.steps button{margin:0;text-align:left;background:var(--card);color:var(--ink)}
.row{border-bottom:1px solid var(--line);padding:.7rem 0;overflow-wrap:anywhere}
.row small{display:block;color:var(--muted)}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="toasts" role="status"></div>');

function toast(text) {
  const note = document.createElement('div');
  note.className = 'toast';
  note.textContent = text;
  $('toasts').append(note);
  setTimeout(() => note.remove(), 6000);
}
window.alert = toast;
new MutationObserver(() => {
  if ($('msg').textContent) { toast($('msg').textContent); say(''); }
}).observe($('msg'), { childList: true });

$('home').insertAdjacentHTML('beforeend',
  '<div class="steps" id="steps"></div><h2>Recent pitches</h2><div id="history"></div>');

async function journey() {
  const [a, c, b, e] = await Promise.all([
    db.from('agencies').select('name'),
    db.from('creators').select('id').limit(1),
    db.from('brands').select('id').limit(1),
    db.from('emails').select('recipient, subject, status, created_at')
      .order('created_at', { ascending: false }).limit(10)
  ]);
  const error = a.error || c.error || b.error || e.error;
  if (error) return toast(error.message);

  const steps = [['Set up your agency', a, 'agency'], ['Add a creator', c, 'creators'],
    ['Add a brand', b, 'brands'], ['Send your first pitch', e, 'pitch']];
  $('steps').replaceChildren(...steps.map(([label, result, view]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = (result.data.length ? '✓ ' : '○ ') + label;
    button.onclick = () => openView(view);
    return button;
  }));

  $('history').replaceChildren(...(e.data.length ? e.data.map(mail => {
    const row = document.createElement('div');
    row.className = 'row';
    const title = document.createElement('strong');
    title.textContent = mail.subject;
    const info = document.createElement('small');
    info.textContent = `${mail.recipient}, ${new Date(mail.created_at).toLocaleDateString()}, ` +
      (mail.status === 'sent' ? 'Sent' : 'Check your Gmail Sent folder');
    row.append(title, info);
    return row;
  }) : ['No pitches sent yet.']));
}

const plainDraw = draw;
draw = () => { plainDraw(); journey(); };

$('body').insertAdjacentHTML('afterend',
  '<small id="words"></small><button type="button" id="copy">Copy draft</button>');
const fit = () => {
  const box = $('body');
  const count = box.value.trim().split(/\s+/).filter(Boolean).length;
  $('words').textContent = count ? count + ' words' : '';
  box.style.height = 'auto';
  if (box.scrollHeight) box.style.height = box.scrollHeight + 4 + 'px';
};
$('body').addEventListener('input', fit);
new MutationObserver(() => setTimeout(fit)).observe($('pitch'), { attributes: true });
$('copy').onclick = () => navigator.clipboard
  .writeText($('subject').value + '\n\n' + $('body').value)
  .then(() => toast('Draft copied.'), () => toast('Could not copy.'));
