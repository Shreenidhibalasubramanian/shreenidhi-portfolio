'use strict';
const menuButton = document.querySelector('#toggle');
const navigation = document.querySelector('#nav');
const compact = window.matchMedia('(max-width: 760px)');
document.documentElement.classList.add('js');
menuButton.hidden = false;

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuButton.addEventListener('click', () => {
  const opening = !navigation.classList.contains('open');
  setMenu(opening);
  if (opening) navigation.querySelector('a').focus();
});
compact.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', e => {
  if (!menuButton.contains(e.target)) setMenu(false);
});
document.addEventListener('focusin', e => {
  if (!navigation.contains(e.target) && !menuButton.contains(e.target)) setMenu(false);
});

const anchors = [...navigation.querySelectorAll('a')];
const sections = anchors.map(a => document.querySelector(a.hash));
function highlight() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.length - 1 : sections.reduce((index,s,i) =>
    s.getBoundingClientRect().top <= Math.max(130,innerHeight*.28) ? i : index, -1);
  anchors.forEach((a,i) => {
    if (i === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
let waiting = false;
window.addEventListener('scroll', () => {
  if (!waiting) requestAnimationFrame(() => { highlight(); waiting = false; });
  waiting = true;
},{passive:true});
highlight();


const dashboard = document.querySelector('#zoom');
const capture = document.querySelector('.capture');
if (dashboard && dashboard.showModal) {
  capture.addEventListener('click', event => {
    event.preventDefault();
    dashboard.showModal();
  });
  dashboard.addEventListener('click',event => {
    if (event.target === dashboard) dashboard.close();
  });
}
