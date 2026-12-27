const WA = '8801611869445';
// Google Apps Script web app that saves each registration to a Google Sheet (see sheet/Code.gs).
// Leave empty to only use WhatsApp.
const SHEET_URL = '';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

// ---------- Checklist ----------
const boxes = [...document.querySelectorAll('#checklist input')];
const score = document.getElementById('score');
const msgs = ['', 'একটা মিলেছে? শুরু করার জন্য যথেষ্ট।', 'দুইটা! ঠিক জায়গায় এসেছ।', 'এই কোর্সটা আসলেই তোমার জন্য 👌', 'এই কোর্সটা আসলেই তোমার জন্য 👌', 'চিন্তা নেই, একসাথে ঠিক করে ফেলব 💪', 'সবগুলো! তাহলে আর দেরি কেন? 😄'];
boxes.forEach(b => b.addEventListener('change', () => {
  const n = boxes.filter(x => x.checked).length;
  score.innerHTML = `<b>${bn(n)}</b>/৬ মিলেছে${n ? `<small>${msgs[n]}</small>` : ''}`;
}));

// ---------- Logic gate playground ----------
const G = {
  AND: [(a, b) => a & b, 'Y = A · B'],
  OR: [(a, b) => a | b, 'Y = A + B'],
  NAND: [(a, b) => 1 - (a & b), "Y = (A · B)'"],
  NOR: [(a, b) => 1 - (a | b), "Y = (A + B)'"],
  XOR: [(a, b) => a ^ b, 'Y = A ⊕ B'],
};
let gate = 'AND', A = 0, B = 0;
const swA = document.getElementById('swA'), swB = document.getElementById('swB');
const bulb = document.getElementById('bulb'), tt = document.getElementById('tt');
function draw() {
  const f = G[gate][0], y = f(A, B);
  document.getElementById('gateName').textContent = gate;
  document.getElementById('gateExpr').textContent = G[gate][1];
  swA.setAttribute('aria-pressed', !!A); swA.querySelector('b').textContent = A;
  swB.setAttribute('aria-pressed', !!B); swB.querySelector('b').textContent = B;
  bulb.classList.toggle('lit', !!y); bulb.querySelector('b').textContent = y;
  tt.innerHTML = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) =>
    `<tr class="${a === A && b === B ? 'cur' : ''}"><td>${a}</td><td>${b}</td><td>${f(a, b)}</td></tr>`).join('');
}
swA.onclick = () => { A ^= 1; draw(); };
swB.onclick = () => { B ^= 1; draw(); };
document.querySelectorAll('.gates button').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('.gates button').forEach(x => x.classList.toggle('on', x === btn));
  gate = btn.dataset.g; draw();
});
draw();

// ---------- Registration form (sends details to WhatsApp) ----------
const form = document.getElementById('regForm');
const err = document.getElementById('err');
const course = () => form.querySelector('input[name=course]:checked').value;
function syncCourse() {
  const c = course();
  form.querySelectorAll('.only-batch').forEach(el => el.hidden = c !== 'batch');
  form.querySelectorAll('.need-gender, .need-year').forEach(el => el.hidden = c === 'consult');
  form.querySelectorAll('.only-consult').forEach(el => el.hidden = c !== 'consult');
}
form.querySelectorAll('input[name=course]').forEach(r => r.addEventListener('change', syncCourse));
document.querySelectorAll('[data-course]').forEach(a => a.addEventListener('click', () => {
  form.querySelector(`input[name=course][value=${a.dataset.course}]`).checked = true; syncCourse();
}));
syncCourse();

const toEn = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const phoneOk = v => /^(\+?88)?01[3-9]\d{8}$/.test(toEn(v).replace(/[\s-]/g, ''));

form.addEventListener('submit', e => {
  e.preventDefault();
  err.textContent = '';
  form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  const c = course();
  const need = { batch: ['batch', 'name', 'phone', 'guardian', 'college', 'year', 'plan'], exam: ['batch', 'name', 'phone', 'guardian', 'college', 'year'], consult: ['level', 'name', 'phone', 'guardian', 'college'] }[c];
  const bad = need.map(n => form[n]).filter(el => !el.value.trim());
  const badPhone = ['phone', 'guardian'].map(n => form[n]).filter(el => el.value.trim() && !phoneOk(el.value));
  bad.push(...badPhone);
  if (bad.length) {
    bad.forEach(el => el.classList.add('invalid'));
    err.textContent = bad.length === badPhone.length ? 'মোবাইল নম্বরটা আরেকবার দেখো (01XXXXXXXXX)।' : 'লাল দাগ দেওয়া ঘরগুলো পূরণ করো।';
    bad[0].focus();
    return;
  }
  const f = n => form[n].value.trim();
  const lines = c === 'exam' ? [
    'আসসালামু আলাইকুম, আমি এক্সাম ও সলিউশন ব্যাচে (৳৪,৯৯০) ভর্তি হতে চাই।', '',
    `শিক্ষার্থী: ${f('batch')}`, `নাম: ${f('name')}`, `মোবাইল: ${f('phone')}`, `অভিভাবকের নম্বর: ${f('guardian')}`,
    `কলেজ: ${f('college')}`, `HSC বছর: ${f('year')}`,
  ] : c === 'batch' ? [
    'আসসালামু আলাইকুম, আমি HSC ICT স্পেশাল ব্যাচে ভর্তি হতে চাই।', '',
    `শিক্ষার্থী: ${f('batch')}`, `নাম: ${f('name')}`, `মোবাইল: ${f('phone')}`, `অভিভাবকের নম্বর: ${f('guardian')}`,
    `কলেজ: ${f('college')}`, `HSC বছর: ${f('year')}`, `ফি প্ল্যান: ${f('plan')}`,
  ] : [
    'আসসালামু আলাইকুম, আমি ওয়ান-টু-ওয়ান কনসালটেন্সি সেশন (৳৭৬৫) নিতে চাই।', '',
    `প্রস্তুতি: ${f('level')}`, `নাম: ${f('name')}`, `মোবাইল: ${f('phone')}`, `অভিভাবকের নম্বর: ${f('guardian')}`,
    `স্কুল/কলেজ: ${f('college')}`,
  ];
  if (SHEET_URL && !form.website.value) {
    const data = new URLSearchParams({ course: { batch: 'HSC ICT ব্যাচ', exam: 'এক্সাম ব্যাচ', consult: 'কনসালটেন্সি' }[c] });
    ['batch', 'level', 'name', 'phone', 'guardian', 'college', 'year', 'plan'].forEach(n => {
      if (need.includes(n)) data.append(n, f(n));
    });
    fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data, keepalive: true }).catch(() => {});
  }
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

// ---------- Countdowns (Bangladesh time) ----------
const cds = [...document.querySelectorAll('[data-countdown]')];
function tick() {
  const now = Date.now();
  cds.forEach(el => {
    const left = new Date(el.dataset.countdown).getTime() - now;
    if (left <= 0) { el.innerHTML = `<span class="cd-done">${el.dataset.done}</span>`; return; }
    const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60;
    const box = (v, l) => `<span class="cd-box"><b>${bn(String(v).padStart(2, '0'))}</b><small>${l}</small></span>`;
    el.innerHTML = `<span class="cd-label">${el.dataset.label}</span>` + (el.dataset.compact
      ? `<b class="cd-inline">${bn(d)} দিন</b>`
      : box(d, 'দিন') + box(h, 'ঘণ্টা') + box(m, 'মিনিট'));
  });
}
if (cds.length) { tick(); setInterval(tick, 30000); }

// ---------- Reveal on scroll + floating button ----------
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.checklist, .board, .toc, .term, .tcard, .ticket, .form, details').forEach(el => {
    el.classList.add('reveal'); io.observe(el);
  });
  const fl = document.querySelector('.float-cta');
  new IntersectionObserver(([x]) => fl.classList.toggle('top', x.isIntersecting), { threshold: .1 }).observe(document.querySelector('.hero'));
  new IntersectionObserver(([x]) => fl.classList.toggle('hide', x.isIntersecting), { threshold: .2 }).observe(document.getElementById('register'));
}
