// Registration: builds a WhatsApp message with the student's details (no server needed).
const WA = '8801611869445';
const form = document.getElementById('regForm');
const err = document.getElementById('err');

// "Join this plan" buttons pre-select the plan
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => {
  form.plan.value = a.dataset.plan;
}));

const bnDigits = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const phoneOk = v => /^(\+?88)?01[3-9]\d{8}$/.test(bnDigits(v).replace(/[\s-]/g, ''));

form.addEventListener('submit', e => {
  e.preventDefault();
  err.textContent = '';
  form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  const bad = [];
  ['batch', 'name', 'phone', 'college', 'year', 'plan', 'guardian'].forEach(n => { if (!form[n].value.trim()) bad.push(form[n]); });
  if (form.phone.value.trim() && !phoneOk(form.phone.value)) bad.push(form.phone);
  if (form.guardian.value.trim() && !phoneOk(form.guardian.value)) bad.push(form.guardian);
  if (bad.length) {
    bad.forEach(el => el.classList.add('invalid'));
    err.textContent = bad.includes(form.phone) && form.phone.value.trim() ? 'মোবাইল নম্বরটা ঠিক আছে কিনা দেখো (01XXXXXXXXX)।' : 'তারকা (*) চিহ্নিত ঘরগুলো পূরণ করো।';
    bad[0].focus();
    return;
  }
  const f = n => form[n].value.trim();
  const msg = [
    'আসসালামু আলাইকুম স্যার, আমি HSC ICT স্পেশাল কোর্সে ভর্তি হতে চাই।',
    '',
    `ব্যাচ: ${f('batch')}`,
    `নাম: ${f('name')}`,
    `মোবাইল: ${f('phone')}`,
    `কলেজ: ${f('college')}`,
    `HSC বছর: ${f('year')}`,
    f('group') && `বিভাগ: ${f('group')}`,
    `ফি প্ল্যান: ${f('plan')}`,
    `অভিভাবকের নম্বর: ${f('guardian')}`,
  ].filter(x => x !== '' && x !== false).join('\n').replace('\n\n\n', '\n\n');
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

// Reveal-on-scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => {
  if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
}), { threshold: .12 }) : null;
document.querySelectorAll('.card, .chapters li, .plan, .sched div, .extras div, details, .tcard, .form').forEach(el => {
  if (io) { el.classList.add('reveal'); io.observe(el); }
});

// Hide the floating button while the form is on screen
const fl = document.querySelector('.float-cta');
const reg = document.getElementById('register');
if (fl && 'IntersectionObserver' in window) {
  new IntersectionObserver(([x]) => fl.classList.toggle('hide', x.isIntersecting), { threshold: .2 }).observe(reg);
}

// Show the floating button only after the hero is scrolled past
const hero = document.querySelector('.hero');
if (fl && hero && 'IntersectionObserver' in window) {
  new IntersectionObserver(([x]) => fl.classList.toggle('top', x.isIntersecting), { threshold: .1 }).observe(hero);
}
