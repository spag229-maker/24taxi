(function () {
  'use strict';

  // endpoint закодирован в base64; декодируется только в момент отправки
  const _ep = atob('aHR0cHM6Ly9mb3Jtc3ByZWUuaW8vZi9tbmpremRuZQ==');

  const _v = {
    n: { re: /^[а-яёА-ЯЁa-zA-Z\s]{2,}$/, rx: /[^а-яёА-ЯЁa-zA-Z\s]/g, e: 'Введите имя — только буквы и пробелы, минимум 2 символа' },
    p: { re: /^\d{10}$/, e: 'Введите 10 цифр номера после +7' },
  };

  function _mask(s) {
    let d = s.replace(/\D/g, '');
    if (d[0] === '7' || d[0] === '8') d = d.slice(1);
    d = d.slice(0, 10);
    if (!d) return '';
    let r = '+7';
    if (d.length > 0) r += '-' + d.slice(0, 3);
    if (d.length > 3) r += '-' + d.slice(3, 6);
    if (d.length > 6) r += '-' + d.slice(6, 8);
    if (d.length > 8) r += '-' + d.slice(8, 10);
    return r;
  }

  function _digits(s) {
    return s.replace(/\D/g, '').replace(/^7/, '');
  }

  function _hint(f) {
    return f.closest('.form-field').querySelector('.form-hint');
  }

  function _err(f, msg) {
    const w = f.closest('.form-field');
    w.classList.add('has-error');
    w.classList.remove('has-success');
    const h = _hint(f);
    if (h) h.textContent = msg || (f.name === 'phone' ? _v.p.e : _v.n.e);
  }

  function _ok(f) {
    const w = f.closest('.form-field');
    w.classList.remove('has-error');
    w.classList.add('has-success');
  }

  function _clear(f) {
    f.closest('.form-field').classList.remove('has-error');
  }

  function _validate(f) {
    const isPhone = f.name === 'phone';
    const val = isPhone ? _digits(f.value) : f.value.trim();
    if (!val) { _err(f, 'Это обязательное поле'); return false; }
    const cfg = isPhone ? _v.p : _v.n;
    if (!cfg.re.test(val)) { _err(f); return false; }
    _ok(f);
    return true;
  }

  function _netErr(form) {
    let el = form.querySelector('._ne');
    if (!el) {
      el = document.createElement('p');
      el.className = 'form-network-error _ne';
      form.appendChild(el);
    }
    el.textContent = 'Не удалось отправить заявку. Позвоните нам напрямую.';
  }

  function _submit(e) {
    e.preventDefault();
    const form = e.target;
    const inputs = form.querySelectorAll('input[name="name"],input[name="phone"]');
    let ok = true;
    inputs.forEach(f => { if (!_validate(f)) ok = false; });
    if (!ok) { const fe = form.querySelector('.has-error input'); if (fe) fe.focus(); return; }

    const btn = form.querySelector('.btn-submit');
    btn.textContent = 'Отправляем...';
    btn.disabled = true;

    const fd = new FormData(form);

    fetch(_ep, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(r => {
        if (r.ok) {
          form.reset();
          form.querySelectorAll('.form-field').forEach(w => {
            w.classList.remove('has-error', 'has-success');
            const h = w.querySelector('.form-hint');
            if (h) h.textContent = '';
          });
          document.getElementById('successModal').classList.add('active');
        } else { return r.json().then(b => { throw new Error(b.error); }); }
      })
      .catch(() => _netErr(form))
      .finally(() => { btn.textContent = 'Оставить заявку'; btn.disabled = false; });
  }

  function _initForm(form) {
    if (!form) return;
    form.querySelectorAll('input[name="name"],input[name="phone"]').forEach(f => {
      const w = f.closest('.form-field');
      const h = document.createElement('span');
      h.className = 'form-hint';
      h.setAttribute('aria-live', 'polite');
      w.appendChild(h);

      f.addEventListener('input', () => {
        if (f.name === 'phone') {
          const cur = f.selectionStart;
          const before = f.value.slice(0, cur).replace(/\D/g, '').length;
          f.value = _mask(f.value);
          let nc = 0, cnt = 0;
          for (let i = 0; i < f.value.length; i++) {
            if (/\d/.test(f.value[i])) cnt++;
            if (cnt === before) { nc = i + 1; break; }
          }
          f.setSelectionRange(nc, nc);
        } else {
          f.value = f.value.replace(_v.n.rx, '');
        }
        if (w.classList.contains('has-error')) _clear(f);
      });

      f.addEventListener('blur', ev => {
        const t = ev.relatedTarget;
        if (t && t.classList.contains('btn-submit')) return;
        if (f.value.trim()) _validate(f);
      });
    });
    form.addEventListener('submit', _submit);
  }

  // Modal
  const _modal = document.getElementById('successModal');
  _modal.addEventListener('click', e => { if (e.target === _modal) _modal.classList.remove('active'); });
  document.querySelector('.btn-modal-close').addEventListener('click', () => _modal.classList.remove('active'));

  // FAQ
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const ans = item.querySelector('.faq-a');
      const was = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.faq-a').style.maxHeight = '0';
        el.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!was) { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  // Mobile nav
  const _hbtn = document.getElementById('hamburgerBtn');
  const _mnav = document.getElementById('mobileNav');
  _hbtn.addEventListener('click', () => {
    const o = _mnav.classList.toggle('open');
    _hbtn.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  _mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    _mnav.classList.remove('open');
    _hbtn.setAttribute('aria-expanded', 'false');
  }));

  // Scroll animations
  const _obs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.style.opacity = '1';
        en.target.style.transform = 'translateY(0)';
        _obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.card,.step,.review-card,.checklist li').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .5s ease,transform .5s ease';
    _obs.observe(el);
  });

  _initForm(document.getElementById('heroForm'));
  _initForm(document.getElementById('ctaForm'));
}());
