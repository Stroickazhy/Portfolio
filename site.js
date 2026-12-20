'use strict';

document.documentElement.classList.add('has-js');
const root = document.documentElement;
const chooseLanguage = document.querySelector('.lang-switch');
const pictures = [...document.querySelectorAll('img[data-alt-zh]')];
pictures.forEach(p => { p.dataset.altEn = p.alt; });
function renderLanguage() {
  const chinese = root.lang === 'zh-CN';
  const label = chinese ? '切换为英文' : 'Switch to Chinese';
  chooseLanguage.setAttribute('aria-label',label);
  chooseLanguage.title = label;
  document.querySelector('nav').setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
  document.querySelector('.wordmark').setAttribute('aria-label', chinese ? 'Echo Zhao · 首页' : 'Echo Zhao — Home');
  pictures.forEach(p => { p.alt = chinese ? p.dataset.altZh : p.dataset.altEn; });
  document.querySelector('.lightbox')?.setAttribute('aria-label', chinese ? '项目图片' : 'Project image');
  document.querySelector('.close-lightbox')?.setAttribute('aria-label', chinese ? '关闭图片' : 'Close image');
}
renderLanguage();
chooseLanguage.addEventListener('click', () => {
  root.lang = root.lang === 'zh-CN' ? 'en' : 'zh-CN';
  try { localStorage.setItem('echo-language', root.lang); } catch {}
  renderLanguage();
});

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const words = [...document.querySelectorAll('.rotate-word')];
let word = 0;
let changes = 0;
let wordTimer;
function startRotation() {
  clearInterval(wordTimer);
  if (words.length < 2 || reduced.matches || document.hidden || changes >= words.length - 1) return;
  wordTimer = setInterval(() => {
    const old = words[word];
    const next = words[(word + 1) % words.length];
    words.forEach(w => w.classList.remove('leaving'));
    old.classList.replace('current','leaving');
    next.classList.add('current');
    word = (word + 1) % words.length;
    if (++changes >= words.length - 1) clearInterval(wordTimer);
  }, 2000);
}
startRotation();
reduced.addEventListener('change',startRotation);
document.addEventListener('visibilitychange',startRotation);

if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(items => {
    items.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('revealed');
      observer.unobserve(target);
    });
  },{threshold:0.09});
  root.classList.add('has-reveal');
  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}

const progress = document.querySelector('.progress');
let pending = false;
function measure() {
  const max = root.scrollHeight - innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  progress.style.transform = 'scaleX(' + ratio + ')';
  pending = false;
}
function requestMeasure(){
  if (pending) return;
  pending = true;
  requestAnimationFrame(measure);
}
measure();
addEventListener('load', requestMeasure);
addEventListener('scroll', requestMeasure, {passive:true});
addEventListener('resize', requestMeasure);

const lightbox = document.querySelector('.lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const photo = lightbox.querySelector('img');
  let previous;
  document.querySelectorAll('.zoom').forEach(trigger => trigger.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    previous = trigger;
    photo.src = trigger.href;
    photo.alt = trigger.querySelector('img').alt;
    lightbox.showModal();
  }));
  lightbox.querySelector('.close-lightbox').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('close', () => {
    photo.removeAttribute('src');
    if (previous) previous.focus({preventScroll:true});
  });
}
