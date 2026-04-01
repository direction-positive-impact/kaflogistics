/* =============================================
   KAF LOGISTICS — contact.js
   Form validation + AJAX submit
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
  const form     = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn= document.getElementById('btn-submit');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = form.querySelector('#f-name')?.value.trim()    || '';
    const company = form.querySelector('#f-company')?.value.trim() || '';
    const email   = form.querySelector('#f-email')?.value.trim()   || '';
    const phone   = form.querySelector('#f-phone')?.value.trim()   || '';
    const subject = form.querySelector('#f-subject')?.value        || '';
    const msg     = form.querySelector('#f-msg')?.value.trim()     || '';

    /* Validation */
    if (!name || !email || !msg) {
      showFeedback('err', t('f_invalid'));
      shake(form);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('err', currentLang === 'ar'
        ? 'يرجى إدخال بريد إلكتروني صحيح.'
        : currentLang === 'en'
          ? 'Please enter a valid email address.'
          : 'Veuillez entrer une adresse email valide.');
      return;
    }

    /* UI loading */
    submitBtn.disabled = true;
    const btnSpan = submitBtn.querySelector('span');
    const origText = btnSpan?.textContent;
    if (btnSpan) btnSpan.textContent = t('f_loading');
    hideFeedback();

    try {
      const body = new FormData();
      body.append('name',    name);
      body.append('company', company);
      body.append('email',   email);
      body.append('phone',   phone);
      body.append('subject', subject);
      body.append('message', msg);
      body.append('lang',    currentLang);
      body.append('website', ''); /* honeypot */

      const res  = await fetch('php/send-mail.php', { method: 'POST', body });
      const data = await res.json();

      if (data.success) {
        showFeedback('ok', t('f_ok'));
        form.reset();
        burst(); /* success animation */
      } else {
        showFeedback('err', data.message || t('f_err'));
      }
    } catch (_) {
      showFeedback('err', t('f_err'));
    } finally {
      submitBtn.disabled = false;
      if (btnSpan) btnSpan.textContent = origText || t('f_send');
    }
  });
});

function showFeedback(type, msg) {
  const el = document.getElementById('form-feedback');
  if (!el) return;
  el.className = 'form-feedback ' + type;
  el.textContent = msg;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function hideFeedback() {
  const el = document.getElementById('form-feedback');
  if (el) el.className = 'form-feedback';
}

function shake(el) {
  el.style.animation = 'shake .4s ease';
  setTimeout(() => { el.style.animation = ''; }, 420);
  const s = document.createElement('style');
  s.textContent = '@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
  document.head.appendChild(s);
}

function burst() {
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('div');
    const tx = (Math.random() - .5) * 140;
    const ty = (Math.random() - .5) * 140;
    p.style.cssText = `position:fixed;left:50%;top:50%;width:8px;height:8px;background:var(--gold);border-radius:50%;pointer-events:none;z-index:9999;animation:burst .9s ease forwards;animation-delay:${Math.random()*.25}s;--tx:${tx}px;--ty:${ty}px;`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
  const s = document.createElement('style');
  if (!document.querySelector('#burst-style')) {
    s.id = 'burst-style';
    s.textContent = '@keyframes burst{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(calc(-50% + var(--tx)),calc(-50% + var(--ty))) scale(0)}}';
    document.head.appendChild(s);
  }
}
