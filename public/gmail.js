const GOOGLE_CLIENT_ID = '817601588681-g8crrophj7qn45v4fuomln5mssd1l9m8.apps.googleusercontent.com';
let gmailToken = '', tokenClient;

const gsi = document.createElement('script');
gsi.src = 'https://accounts.google.com/gsi/client';
gsi.onload = () => tokenClient = google.accounts.oauth2.initTokenClient({
  client_id: GOOGLE_CLIENT_ID,
  scope: 'https://www.googleapis.com/auth/gmail.send',
  callback: r => {
    gmailToken = r.access_token || '';
    alert(gmailToken ? 'Gmail connected.' : 'Gmail was not connected.');
  }
});
document.head.append(gsi);

const b64 = text => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

async function sendGmail(to, subject, body) {
  to = to.trim().toLowerCase();
  if (!gmailToken) return alert('Tap Connect Gmail first.');
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)) return alert('Enter one valid email address.');
  if (!subject.trim() || !body.trim()) return alert('Subject and message are required.');

  const since = new Date(Date.now() - 86400000).toISOString();
  const { count, error: countError } = await db.from('emails')
    .select('id', { count: 'exact', head: true }).gte('created_at', since);
  if (countError) return alert(countError.message);
  if (count >= 20) return alert('Daily limit of 20 reached.');
  if (!confirm(`Send this email to ${to}?`)) return;

  const { data: row, error } = await db.from('emails')
    .insert({ recipient: to, subject, body }).select().single();
  if (error) return alert(error.code === '23505' ? 'You already emailed this address.' : error.message);

  const chars = [...subject.replace(/[\r\n]+/g, ' ')];
  const parts = [];
  while (chars.length) parts.push(`=?UTF-8?B?${b64(chars.splice(0, 11).join(''))}?=`);
  const mime = [`To: ${to}`, `Subject: ${parts.join('\r\n ')}`, 'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
    b64(body).replace(/.{76}/g, '$&\r\n')].join('\r\n');

  try {
    const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + gmailToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw: b64(mime).replace(/\+/g, '-').replace(/\//g, '_') })
    });
    const out = await r.json();
    if (!r.ok) {
      await db.from('emails').delete().eq('id', row.id);
      return alert(out.error?.message || 'Sending failed.');
    }
    await db.from('emails').update({ status: 'sent', gmail_id: out.id, thread_id: out.threadId }).eq('id', row.id);
    alert('Email sent.');
  } catch {
    alert('Connection lost. Check your Gmail Sent folder before trying again.');
  }
}

function gmailButton(after, getEmail) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Send with Gmail';
  button.onclick = async () => {
    button.disabled = true;
    await sendGmail(...getEmail());
    button.disabled = false;
  };
  after.after(button);
}

const connect = document.createElement('button');
connect.type = 'button';
connect.textContent = 'Connect Gmail';
connect.onclick = () => tokenClient ? tokenClient.requestAccessToken() : alert('Google is still loading.');
$('pitch').querySelector('h2').after(connect);

gmailButton($('send'), () => [
  brandRows.find(x => x.id === $('pBrand').value)?.contact_email || '',
  $('subject').value, $('body').value]);

if ($('ideaList')) new MutationObserver(() => {
  [...$('ideaList').children].forEach(box => {
    if (box.dataset.gmail) return;
    box.dataset.gmail = 1;
    const [email, subject] = box.querySelectorAll('input');
    gmailButton(box.querySelector('button'), () =>
      [email.value, subject.value, box.querySelector('textarea').value]);
  });
}).observe($('ideaList'), { childList: true });
