const fits = {
  straight: {
    title: 'Toʻgʻri',
    desc: 'Sondan pastgacha bir xil kenglikda tushadi. Krossovka bilan ham, tufli bilan ham boʻladi. Birinchi marta olayotganlarga shuni maslahat beramiz.',
    rise: 'Oʻrta',
    price: 649000,
    path: 'M22 10H98L103 195H68L60 74L52 195H17Z'
  },
  wide: {
    title: 'Keng',
    desc: 'Sondan boshlab erkin, pastga qarab biroz kengayadi. Yozda issiq qilmaydi, oʻtirib-turganda qisib qoʻymaydi.',
    rise: 'Baland',
    price: 689000,
    path: 'M22 10H98L113 195H67L60 74L53 195H7Z'
  },
  slim: {
    title: 'Ixcham',
    desc: 'Oyoq shaklida tushadi, lekin siqmaydi: matoga 2% elastan qoʻshilgan. Poliester yoʻq.',
    rise: 'Oʻrta',
    price: 619000,
    path: 'M23 10H97L90 195H66L60 74L54 195H30Z'
  },
  flared: {
    title: 'Klyosh',
    desc: 'Tizzagacha tor, tizzadan pastga kengayadi. Poshnali poyabzal bilan kiysangiz, oyoq uzunroq koʻrinadi.',
    rise: 'Baland',
    price: 709000,
    path: 'M22 10H98L94 125L107 195H70L64 125L60 74L56 125L50 195H13L26 125Z'
  }
};

const sizes = [26, 28, 30, 31, 32, 34, 36];

const products = [
  { id: 'p1', name: 'Toʻgʻri jinsi, xom', cat: 'erkak', img: 'togri-xom.jpg', price: 649000, note: 'Yangi partiya' },
  { id: 'p2', name: 'Keng jinsi, oʻrta koʻk', cat: 'ayol', img: 'keng-och.jpg', price: 689000 },
  { id: 'p3', name: 'Ixcham jinsi, qora', cat: 'erkak', img: 'ixcham-qora.jpg', price: 619000 },
  { id: 'p4', name: 'Klyosh, toʻq koʻk', cat: 'ayol', img: 'klyosh.jpg', price: 709000, note: '6 ta qoldi' },
  { id: 'p5', name: 'Denim kurtka, xom', cat: 'kurtka', img: 'kurtka-xom.jpg', price: 890000 },
  { id: 'p6', name: 'Denim kurtka, och yuvilgan', cat: 'kurtka', img: 'kurtka-och.jpg', price: 920000 }
];

const $ = (sel) => document.querySelector(sel);
const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm';

function jeansSvg(path, color) {
  return `
    <defs>
      <pattern id="twill" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="4" fill="${color}"/>
        <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,255,255,.09)" stroke-width="1.4"/>
      </pattern>
    </defs>
    <path d="${path}" fill="url(#twill)"/>
    <path d="M22 22H98" stroke="#c86432" stroke-width="1" stroke-dasharray="3 2"/>
    <path d="M30 22C32 38 42 44 52 44M90 22C88 38 78 44 68 44" fill="none" stroke="#c86432" stroke-width="1" stroke-dasharray="3 2"/>
    <circle cx="60" cy="16" r="2.4" fill="#c86432"/>`;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

/* Savat */
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem('qayta-cart')) || [];
} catch {
  cart = [];
}

function saveCart() {
  localStorage.setItem('qayta-cart', JSON.stringify(cart));
  renderCart();
}

function addToCart(item) {
  const found = cart.find((c) => c.key === item.key);
  if (found) found.qty += 1;
  else cart.push({ ...item, qty: 1 });
  saveCart();
  toast(`${item.name} savatga qoʻshildi`);
}

function renderCart() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const total = cart.reduce((s, c) => s + c.qty * c.price, 0);

  $('#cartCount').textContent = count;
  $('#cartCount').hidden = count === 0;
  $('#cartEmpty').hidden = count > 0;
  $('#cartTotal').textContent = formatPrice(total);
  $('#checkout').disabled = count === 0;

  $('#cartItems').innerHTML = cart.map((c) => `
    <li class="cart-item">
      <img class="cart-thumb" src="img/${c.img}" alt="">
      <div class="cart-item-info">
        <p>${c.name}</p>
        <small>${c.size ? c.size + '-oʻlcham · ' : ''}${formatPrice(c.price)}</small>
      </div>
      <div class="qty">
        <button data-act="minus" data-key="${c.key}" aria-label="Kamaytirish">−</button>
        <span>${c.qty}</span>
        <button data-act="plus" data-key="${c.key}" aria-label="Koʻpaytirish">+</button>
      </div>
    </li>`).join('');
}

function openCart(open) {
  $('#cart').classList.toggle('open', open);
  $('#overlay').classList.toggle('show', open);
  $('#cart').setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
}

/* Fasonlar */
let currentFit = 'straight';
let currentSize = 30;

function renderFit() {
  const f = fits[currentFit];
  $('#fitTitle').textContent = f.title;
  $('#fitDesc').textContent = f.desc;
  $('#fitRise').textContent = f.rise;
  $('#fitPrice').textContent = formatPrice(f.price);
  $('#fitSvg').innerHTML = jeansSvg(f.path, '#1d2b4a');
}

function renderSizes() {
  $('#sizes').innerHTML = sizes.map((s) =>
    `<button class="size${s === currentSize ? ' active' : ''}" data-size="${s}" aria-pressed="${s === currentSize}">${s}</button>`
  ).join('');
}

/* Kolleksiya */
function renderProducts(filter = 'all') {
  const list = products.filter((p) => filter === 'all' || p.cat === filter);
  $('#products').innerHTML = list.map((p) => `
    <article class="product">
      <div class="product-img">
        ${p.note ? `<span class="product-note">${p.note}</span>` : ''}
        <img src="img/${p.img}" alt="${p.name}" loading="lazy" width="960" height="720">
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <span class="price-sm">${formatPrice(p.price)}</span>
      </div>
      <button class="btn-add" data-id="${p.id}">Savatga</button>
    </article>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderFit();
  renderSizes();
  renderProducts();
  renderCart();

  document.querySelectorAll('.fit-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.fit-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      currentFit = tab.dataset.fit;
      renderFit();
    });
  });

  $('#sizes').addEventListener('click', (e) => {
    const btn = e.target.closest('.size');
    if (!btn) return;
    currentSize = Number(btn.dataset.size);
    renderSizes();
  });

  $('#addFit').addEventListener('click', () => {
    const f = fits[currentFit];
    addToCart({
      key: `${currentFit}-${currentSize}`,
      name: `${f.title} jinsi`,
      size: currentSize,
      price: f.price,
      img: 'togri-xom.jpg'
    });
  });

  $('#filters').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    renderProducts(chip.dataset.filter);
  });

  $('#products').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;
    const p = products.find((x) => x.id === btn.dataset.id);
    addToCart({ key: p.id, name: p.name, price: p.price, img: p.img });
  });

  $('#cartItems').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const item = cart.find((c) => c.key === btn.dataset.key);
    item.qty += btn.dataset.act === 'plus' ? 1 : -1;
    if (item.qty <= 0) cart = cart.filter((c) => c !== item);
    saveCart();
  });

  $('#cartOpen').addEventListener('click', () => openCart(true));
  $('#cartClose').addEventListener('click', () => openCart(false));
  $('#overlay').addEventListener('click', () => openCart(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openCart(false); });

  $('#checkout').addEventListener('click', () => {
    cart = [];
    saveCart();
    openCart(false);
    toast('Buyurtmangiz qabul qilindi. 15 daqiqa ichida qoʻngʻiroq qilamiz.');
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (open) => {
    $('#nav').classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = `<i class="fa-solid fa-${open ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  document.querySelectorAll('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => {
    e.preventDefault();
    $('#credits').hidden = !$('#credits').hidden;
  });

  $('#tradeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.elements.name.value.trim();
    const digits = form.elements.phone.value.replace(/\D/g, '');
    const err = $('#formError');

    if (name.length < 2) {
      err.textContent = 'Ismingizni yozing.';
      form.elements.name.focus();
      return;
    }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      form.elements.phone.focus();
      return;
    }
    err.textContent = '';
    form.reset();
    toast(`Rahmat, ${name}! Arizangiz qabul qilindi, tez orada qoʻngʻiroq qilamiz.`);
  });
});
