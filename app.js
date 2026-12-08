const $ = (s) => document.querySelector(s);
const src = (p) => 'public/images/' + encodeURIComponent(p.file);
const thumb = (p) => 'public/thumbs/' + encodeURIComponent(p.file); // made by make-thumbs.sh
const lightbox = $('#lightbox');

let photos = [];   // everything from photos.json
let shown = [];    // what the gallery currently shows (after tag filter)
let featured, current = 0;

const transition = (fn) => (document.startViewTransition ? document.startViewTransition(fn) : fn());

function tagLink(tag, label = tag, active = false) {
  const a = document.createElement('a');
  a.href = tag ? '#gallery/' + encodeURIComponent(tag) : '#gallery';
  a.textContent = label;
  if (active) a.setAttribute('aria-current', 'true');
  return a;
}

function feature() {
  let p;
  do p = photos[Math.floor(Math.random() * photos.length)];
  while (photos.length > 1 && p === featured);
  featured = p;

  // The small thumbnail goes up first so something shows quickly; the full file fades in over it.
  let fullShown = false, shownAt;
  const layer = (url, isFull) => {
    const img = new Image();
    img.alt = p.title || '';
    img.onload = () => {
      if (featured !== p || (fullShown && !isFull)) return; // shuffled away, or the full file won the race
      fullShown = isFull;
      // second layer joins the slow zoom where the first one is now, instead of restarting it
      if (shownAt) img.style.animationDelay = `0s, ${(shownAt - performance.now()) / 1000}s`;
      shownAt ??= performance.now();
      $('#stage').append(img); // fades in over whatever is there
      // drop the covered layers once the 1.4s fade (style.css) is over; a timer, because
      // "reduce motion" turns animations off and then no animationend event ever fires
      setTimeout(() => { while (img.previousSibling) img.previousSibling.remove(); }, 1500);
      $('#hero-title').textContent = p.title || '';
      $('#hero-dl').href = src(p);
      $('#hero-tags').replaceChildren(...(p.tags || []).map((t) => tagLink(t)));
    };
    img.src = url;
  };
  layer(thumb(p), false);
  layer(src(p), true);
}

function renderGallery(tag) {
  if (!photos.some((p) => p.tags?.includes(tag))) tag = ''; // old link to a tag that no longer exists
  const tags = [...new Set(photos.flatMap((p) => p.tags || []))].sort();
  $('#tags').replaceChildren(tagLink('', 'All', !tag), ...tags.map((t) => tagLink(t, t, t === tag)));

  shown = tag ? photos.filter((p) => p.tags?.includes(tag)) : photos;
  $('#grid').replaceChildren(...shown.map((p, i) => {
    const btn = document.createElement('button');
    const img = new Image();
    img.loading = 'lazy';
    img.alt = p.title || '';
    img.onerror = () => { // no thumbnail yet: use the full file; drop the tile if that is missing too
      img.onerror = () => btn.remove();
      img.src = src(p);
    };
    img.src = thumb(p);
    btn.style.setProperty('--i', Math.min(i, 12));
    btn.onclick = () => open(shown.indexOf(p));
    btn.append(img);
    return btn;
  }));
}

function open(i) {
  current = (i + shown.length) % shown.length;
  const p = shown[current];
  const img = lightbox.querySelector('img');
  img.src = thumb(p); // shows at once; without it the previous photo stays up while the big file loads
  const full = new Image();
  full.onload = () => { if (lightbox.open && shown[current] === p) img.src = src(p); };
  full.src = src(p);
  img.alt = p.title || '';
  lightbox.querySelector('p').textContent = p.title || '';
  lightbox.querySelector('a[download]').href = src(p);
  if (!lightbox.open) lightbox.showModal();
}

function route(navigated) {
  const [view, tag] = location.hash.slice(1).split('/').map(decodeURIComponent);
  const gallery = view === 'gallery';
  lightbox.close(); // browser Back must not leave a photo open over the new view
  const apply = () => {
    $('#featured').hidden = gallery;
    $('#gallery').hidden = !gallery;
    for (const a of document.querySelectorAll('header nav a'))
      a.toggleAttribute('aria-current', a.dataset.view === (gallery ? 'gallery' : ''));
    if (gallery) renderGallery(tag);
    scrollTo(0, 0);
  };
  navigated ? transition(apply) : apply(); // no animation on first load
}

$('#shuffle').onclick = feature;
lightbox.onclick = (e) => {
  if (e.target.closest('a')) return; // download and GitHub buttons
  const arrow = e.target.closest('[data-step]');
  if (arrow) return open(current + Number(arrow.dataset.step));
  const third = Math.floor((e.clientX / innerWidth) * 3); // touch screens have no arrow keys: sides step, middle closes
  third === 1 ? lightbox.close() : open(current + third - 1);
};
addEventListener('hashchange', route);
addEventListener('keydown', (e) => {
  if (!lightbox.open) return;
  if (e.key === 'ArrowRight') open(current + 1);
  if (e.key === 'ArrowLeft') open(current - 1);
});

fetch('public/photos.json')
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((data) => {
    if (!Array.isArray(data) || !data.length) throw 'no photos listed';
    photos = data;
    feature();
    route();
  })
  .catch((e) => {
    $('main').innerHTML = '<p class="error"></p>';
    // browsers block fetch() on file:// pages, so the site must come from a web server
    $('.error').textContent = location.protocol === 'file:'
      ? 'Open this site through a local server: run "python3 -m http.server 8000" in the project folder, then visit http://localhost:8000'
      : `Could not load public/photos.json (${e})`;
  });
