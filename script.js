// Világos / sötét mód: alapból a telefon/gép beállítását követi, az ettől eltérő választást a böngésző megjegyzi
const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const setTheme = theme => {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', theme === 'light');
};
setTheme(root.dataset.theme);
const systemLight = matchMedia('(prefers-color-scheme: light)');
const systemTheme = () => systemLight.matches ? 'light' : 'dark';
systemLight.addEventListener('change', () => { if (!localStorage.getItem('theme')) setTheme(systemTheme()); });
themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  if (root.dataset.theme === systemTheme()) localStorage.removeItem('theme'); // újra a rendszert követi
  else localStorage.setItem('theme', root.dataset.theme);
});

// Körhinta: magától lép, csak a szünet gomb állítja le
const hero = document.querySelector('.hero');
const slides = [...hero.querySelectorAll('.slide')];
const dots = [...hero.querySelectorAll('.dot')];
const playButton = hero.querySelector('.play');
let current = 0, timer;

const show = n => {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.inert = i !== current);
  dots.forEach((d, i) => i === current ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
};
const play = on => {
  clearInterval(timer);
  timer = on ? setInterval(() => {
    if (!hero.querySelector('.slide :focus-visible')) show(current + 1); // billentyűzettel kijelölt gomb ne tűnjön el
  }, 5000) : 0;
  playButton.setAttribute('aria-label', on ? 'Megállítás' : 'Lejátszás');
  playButton.classList.toggle('paused', !on);
};
const go = n => { show(n); if (timer) play(true); }; // kézi léptetés után újraindul a számláló

dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
hero.querySelectorAll('.arrow').forEach(a => a.addEventListener('click', () => go(current + +a.dataset.step)));
playButton.addEventListener('click', () => play(!timer));

let touch;
hero.addEventListener('touchstart', e => touch = e.touches[0], { passive: true });
hero.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touch.clientX, dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(current - Math.sign(dx));
});
play(true);

// Az a fül világít, amelyik szakasznál a látogató jár
const nav = document.querySelector('nav');
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  const tab = document.querySelector(`nav a[href="#${e.target.id}"]`);
  e.isIntersecting ? tab.setAttribute('aria-current', 'true') : tab.removeAttribute('aria-current');
  if (e.isIntersecting) nav.scrollLeft = tab.offsetLeft - nav.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2; // keskeny kijelzőn a menüsor is odagördül
}), { rootMargin: '-40% 0px -59% 0px' });
document.querySelectorAll('nav a').forEach(a => spy.observe(document.querySelector(a.hash)));

// Foglalás: a látogató saját levelezőjében nyit meg egy kitöltött levelet, elküldeni neki kell
document.querySelector('form').addEventListener('submit', e => {
  const data = [...new FormData(e.target)];
  const subject = encodeURIComponent('Időpontkérés: ' + data[0][1]);
  const body = encodeURIComponent(data.map(([name, value]) => `${name}: ${value}`).join('\r\n'));
  location.href = `mailto:sargavirag22@gmail.com?subject=${subject}&body=${body}`;
  e.target.querySelector('output').textContent = 'Megnyitjuk a leveleződet a kész levéllel, onnan küldd el. Ha nem nyílik meg, hívj minket: +36 20 925 3446.';
});
