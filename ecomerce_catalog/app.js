const PRODUCTS_URL = './products.json';

async function fetchProducts() {
  try {
    const res = await fetch(PRODUCTS_URL);
    if (!res.ok) throw new Error('Failed to load products');
    return await res.json();
  } catch (e) {
    console.error(e);
    return [];
  }
}

function formatPrice(p, currency = 'USD') {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(p);
  } catch {
    return currency + ' ' + p;
  }
}

function createCard(doc) {
  const template = document.getElementById('product-card-template');
  const el = template.content.cloneNode(true);
  el.querySelector('.product-name').textContent = doc.name;
  el.querySelector('.product-brand').textContent = doc.brand;
  el.querySelector('.product-price').textContent = formatPrice(doc.price, doc.currency);
  el.querySelector('.product-category').textContent = `${doc.category.main} › ${doc.category.sub}`;

  const img = el.querySelector('.product-image');
  img.src =
    (doc.variants && doc.variants[0] && doc.variants[0].images[0]) ||
    'https://via.placeholder.com/300x200?text=No+Image';
  img.alt = doc.name;

  const variantList = el.querySelector('.variant-list');
  (doc.variants || []).forEach((v) => {
    const vEl = document.createElement('span');
    vEl.className = 'variant';
    vEl.textContent = `${v.color} - ${v.size}`;
    variantList.appendChild(vEl);
  });

  const reviewsEl = el.querySelector('.reviews');
  const btn = el.querySelector('.show-reviews');
  btn.addEventListener('click', () => {
    reviewsEl.hidden = !reviewsEl.hidden;
    if (!reviewsEl.hidden) {
      reviewsEl.innerHTML = '';
      (doc.reviews || []).forEach((r) => {
        const d = document.createElement('div');
        d.className = 'review';
        d.innerHTML = `<strong>${r.name}</strong> — ${r.rating}★<div>${r.comment}</div>`;
        reviewsEl.appendChild(d);
      });
    }
  });

  return el;
}

async function render() {
  const products = await fetchProducts();
  const container = document.getElementById('products');
  container.innerHTML = '';
  products.forEach((p) => container.appendChild(createCard(p)));

  const search = document.getElementById('search');
  search.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    container.innerHTML = '';
    products
      .filter((p) =>
        (p.name + ' ' + p.brand + ' ' + (p.category?.main || '')).toLowerCase().includes(q)
      )
      .forEach((p) => container.appendChild(createCard(p)));
  });
}

render();
