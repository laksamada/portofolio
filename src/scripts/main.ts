import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initMedals } from './medals';
import { initKeys } from './keys';

gsap.registerPlugin(ScrollTrigger, SplitText);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const json = (id: string) => JSON.parse(document.getElementById(id)!.textContent!);

/* Smooth scroll */
const lenis = still ? null : new Lenis({ lerp: 0.12 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const jump = (y: number) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y));

/* Header steps aside on the way down */
const bar = $('[data-bar]');
const burger = $<HTMLButtonElement>('[data-burger]');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - lastY) < 6) return;
  bar.classList.toggle('up', y > lastY && y > 240);
  lastY = y;
}, { passive: true });
const menu = (open: boolean) => {
  bar.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.textContent = open ? 'Close' : 'Menu';
  if (open) lenis?.stop();
  else lenis?.start();
};
burger.addEventListener('click', () => menu(!bar.classList.contains('open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });

/* Views: #home, #all-work, #about-me and one per project. Any other hash is a section of the home view. */
const views = new Map($$('[data-view]').map((v) => [v.dataset.view!, v]));
let current = 'home';
const kept = new Map<string, number>(); // where each view was left
history.scrollRestoration = 'manual';
const mark = () => $$('nav a', bar).forEach((a) => {
  const id = a.getAttribute('href')!.slice(1);
  const on = id === current || (id === 'work' && (current === 'all-work' || current.startsWith('p-')));
  if (on) a.setAttribute('aria-current', 'page');
  else a.removeAttribute('aria-current');
});

function swap(name: string, then?: () => void) {
  kept.set(current, scrollY);
  views.forEach((v, k) => { v.hidden = k !== name; });
  current = name;
  mark();
  ScrollTrigger.refresh();
  lenis?.resize(); // the new view has its own height
  then?.();
}

async function go(hash: string, from?: HTMLElement | null, back = false) {
  const id = hash.replace('#', '') || 'home';
  menu(false);
  if (views.has(id)) {
    if (id === current) return void (id === 'home' && (lenis ? lenis.scrollTo(0) : scrollTo(0, 0)));
    const cover = from?.querySelector<HTMLElement>('img');
    const target = views.get(id)!.querySelector<HTMLElement>('[data-cover-target]');
    const y = back ? (kept.get(id) ?? 0) : 0;
    const move = () => swap(id, () => jump(y));
    if (!document.startViewTransition || still) return move();
    if (cover && target) cover.style.viewTransitionName = 'cover';
    const t = document.startViewTransition(() => {
      if (cover) cover.style.viewTransitionName = '';
      move();
      if (cover && target) target.style.viewTransitionName = 'cover';
    });
    await t.finished.catch(() => {});
    if (target) target.style.viewTransitionName = '';
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const inHome = views.get('home')!.contains(el);
  if (inHome && current !== 'home') swap('home');
  if (lenis) lenis.scrollTo(el, { offset: id === 'contact' ? 0 : -50, duration: 1.2 });
  else el.scrollIntoView();
}

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || a.classList.contains('skip')) return;
  e.preventDefault();
  const h = a.getAttribute('href')!;
  if (location.hash !== h) history.pushState(null, '', h);
  go(h, a.hasAttribute('data-cover') ? a : null);
});
addEventListener('popstate', () => {
  const id = location.hash.slice(1);
  if (!id || !views.has(id)) {
    if (current !== 'home') return swap('home', () => jump(kept.get('home') ?? 0));
  }
  go(location.hash || '#home', null, true);
});

/* Type that arrives line by line, and a statement that fills in as it is read */
const setType = () => {
  if (still) return;
  $$('[data-lines]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  });
  const say = $('[data-fill]');
  const words = SplitText.create(say, { type: 'words', wordsClass: 'w' }).words;
  gsap.to(words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: say, start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } });
  // Stacked covers: each one settles back as the next slides over it
  gsap.matchMedia().add('(min-width: 861px)', () => {
    const cards = $$('[data-card]');
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      gsap.to(c.firstElementChild, { scale: 0.93, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
    });
    $$('.stack .pic img').forEach((img) => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
  });
};
document.fonts.ready.then(setType);

/* Photo strip: native scroller, plus drag and buttons */
{
  const ul = $('[data-strip]');
  const by = (d: number) => ul.scrollBy({ left: d * innerWidth * 0.55, behavior: still ? 'auto' : 'smooth' });
  $('[data-back]').addEventListener('click', () => by(-1));
  $('[data-fwd]').addEventListener('click', () => by(1));
  let x = 0, left = 0, down = false;
  ul.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; x = e.clientX; left = ul.scrollLeft; });
  addEventListener('pointermove', (e) => { if (!down) return; ul.classList.add('drag'); ul.scrollLeft = left - (e.clientX - x) * 1.2; });
  addEventListener('pointerup', () => { down = false; ul.classList.remove('drag'); });
}

/* Competitions: the open row chooses the photo */
{
  const rows = $$<HTMLButtonElement>('[data-win]');
  const pics = $$('.show > div');
  const pick = (i: number) => {
    if (rows[i].getAttribute('aria-expanded') === 'true') return;
    rows.forEach((r, n) => r.setAttribute('aria-expanded', String(n === i)));
    pics.forEach((p) => { p.classList.toggle('was', p.classList.contains('on')); p.classList.remove('on'); });
    pics[i].classList.remove('was');
    void pics[i].offsetWidth;
    pics[i].classList.add('on');
    setTimeout(() => ScrollTrigger.refresh(), 500);
  };
  rows.forEach((r, i) => r.addEventListener('click', () => pick(i)));
}
$$<HTMLDetailsElement>('details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));

/* Project filter */
{
  const list = $('.index ul');
  const btns = $$<HTMLButtonElement>('[data-kind]');
  btns.forEach((b) => b.addEventListener('click', () => {
    const run = () => {
      btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      $$('[data-of]').forEach((li) => { li.hidden = Boolean(b.dataset.kind) && li.dataset.of !== b.dataset.kind; });
      list.classList.toggle('cut', Boolean(b.dataset.kind));
    };
    if (document.startViewTransition && !still) document.startViewTransition(run);
    else run();
  }));
}

/* Email */
{
  const b = $<HTMLButtonElement>('[data-copy]');
  const out = $('[data-copied]');
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
      out.textContent = 'Copied. Paste it into your mail app.';
    } catch {
      out.textContent = 'Copying is blocked here. Select the address instead.';
    }
    setTimeout(() => { out.textContent = ''; }, 4000);
  });
}

/* 3D */
initMedals($('[data-hero]'), json('hang'));
initKeys($('[data-keys]'), json('keys'), $('[data-uses]'));

if (location.hash.length > 1) go(location.hash);
mark();
