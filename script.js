const shapes = {
  tee: 'M35 15Q50 27 65 15L90 28 81 45 71 40V85H29V40L19 45 10 28Z',
  shirt: 'M37 12L50 22 63 12 82 22 92 72 80 75 72 42V88H28V42L20 75 8 72 18 22Z',
  coat: 'M36 8L50 38 64 8 82 18 91 74 79 76 73 42 78 95H52V45H48V95H22L27 42 21 76 9 74 18 18Z',
  pants: 'M30 8H70L76 94H57L50 36 43 94H24Z',
  skirt: 'M36 18H64L82 86H18Z',
  shoe: 'M10 45H35Q45 62 70 60Q92 62 92 76H10Z',
  bag: 'M36 38V28Q50 10 64 28V38H80L86 85H14L20 38ZM42 38H58V30Q50 21 42 30Z'
};

const rawItems = [
  ['Kaus katun putih', 'Atasan', 'tee', '#fbfaf7'],
  ['Kemeja linen beige', 'Atasan', 'shirt', '#c8b594'],
  ['Kaus hitam', 'Atasan', 'tee', '#1b1a18'],
  ['Kemeja oxford gading', 'Atasan', 'shirt', '#f3ede0'],
  ['Celana bahan hitam', 'Bawahan', 'pants', '#1b1a18'],
  ['Chino khaki', 'Bawahan', 'pants', '#b29c78'],
  ['Rok midi gading', 'Bawahan', 'skirt', '#f6f1e6'],
  ['Trench coat', 'Luaran', 'coat', '#bfa782'],
  ['Blazer hitam', 'Luaran', 'coat', '#262421'],
  ['Kardigan oat', 'Luaran', 'shirt', '#a99c88'],
  ['Sneakers putih', 'Sepatu', 'shoe', '#fbfaf7'],
  ['Loafers hitam', 'Sepatu', 'shoe', '#1b1a18'],
  ['Tote kanvas', 'Aksesori', 'bag', '#d1c0a0']
];

const items = rawItems.map(([name, cat, shape, color]) => ({ name, cat, shape, color }));
const $ = (id) => document.getElementById(id);

const svgIcon = (it) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${shapes[it.shape]}" fill="${it.color}" stroke="#2a2723" stroke-width="1" fill-rule="evenodd"/></svg>`;
const itemCard = (it) => `<figure><div class="art">${svgIcon(it)}</div><figcaption>${it.name}<small>${it.cat}</small></figcaption></figure>`;

$('rail').innerHTML = [7, 1, 2, 8, 3].map((i) => `<div>${svgIcon(items[i])}</div>`).join('');

// gallery filter
let activeCat = 'Semua';
const cats = ['Semua', ...new Set(items.map((x) => x.cat))];

function renderGallery() {
  const list = activeCat === 'Semua' ? items : items.filter((x) => x.cat === activeCat);
  $('grid').innerHTML = list.map(itemCard).join('');
  $('count').textContent = `Menampilkan ${list.length} dari ${items.length} potong.`;
  [...$('filters').children].forEach((b) => b.setAttribute('aria-pressed', b.textContent === activeCat));
}

cats.forEach((c) => {
  const b = document.createElement('button');
  b.textContent = c;
  b.onclick = () => { activeCat = c; renderGallery(); };
  $('filters').append(b);
});

// mix & match
const slotCats = ['Atasan', 'Bawahan', 'Luaran', 'Sepatu'];
const slots = slotCats.map((cat) => ({
  pool: items.filter((x) => x.cat === cat),
  current: null,
  locked: false,
  view: null
}));

// skip current item so shuffle always changes it
function pickNext(slot) {
  const opts = slot.pool.filter((x) => x !== slot.current);
  slot.current = opts[Math.floor(Math.random() * opts.length)];
}

slots.forEach((slot) => {
  const el = document.createElement('div');
  el.className = 'slot';
  el.innerHTML = '<div></div><button aria-pressed="false">Kunci</button>';
  const [view, lockBtn] = el.children;
  slot.view = view;
  lockBtn.onclick = () => {
    slot.locked = !slot.locked;
    lockBtn.setAttribute('aria-pressed', slot.locked);
    lockBtn.textContent = slot.locked ? 'Terkunci' : 'Kunci';
  };
  $('outfit').append(el);
});

function shuffleOutfit() {
  slots.forEach((s) => {
    if (!s.locked) pickNext(s);
    s.view.innerHTML = itemCard(s.current);
  });
}

$('shuffle').onclick = shuffleOutfit;
$('total').textContent = `${slots.reduce((n, s) => n * s.pool.length, 1)} kombinasi tersedia.`;

// saved outfits (localStorage)
const STORAGE_KEY = 'capsule_saved_outfits';
let saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const saveStorage = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

function renderSaved() {
  $('favBox').hidden = saved.length === 0;
  $('favList').innerHTML = saved.map((set, i) => `
    <li class="fav-item">
      <span class="fav-names">${set.map((x) => x.name).join(' · ')}</span>
      <div class="fav-actions">
        <button type="button" data-use="${i}">Pakai</button>
        <button type="button" data-del="${i}">Hapus</button>
      </div>
    </li>
  `).join('');
}

$('saveFav').onclick = () => {
  const picked = slots.map((s) => s.current);
  const key = picked.map((x) => x.name).join('/');
  if (saved.some((set) => set.map((x) => x.name).join('/') === key)) return;
  saved.unshift(picked);
  saveStorage();
  renderSaved();
};

$('favList').onclick = (e) => {
  const useIdx = e.target.dataset.use;
  const delIdx = e.target.dataset.del;

  if (useIdx !== undefined) {
    slots.forEach((slot, i) => {
      slot.current = saved[useIdx][i];
      slot.view.innerHTML = itemCard(slot.current);
    });
  }
  if (delIdx !== undefined) {
    saved.splice(delIdx, 1);
    saveStorage();
    renderSaved();
  }
};

renderGallery();
shuffleOutfit();
renderSaved();