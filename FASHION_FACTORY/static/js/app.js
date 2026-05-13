// ─── State ─────────────────────────────────────────────────────────────────
const API = '';
let token = localStorage.getItem('token');
let username = localStorage.getItem('username');
let currentCategory = 'all';

// ─── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadFeaturedProducts();
  if (token) updateCartBadge();
});

// ─── Page Navigation ────────────────────────────────────────────────────────
function showPage(page) {
  const pages = ['home', 'shop', 'cart', 'login', 'register'];
  pages.forEach(p => {
    const el = document.getElementById(p + 'Page');
    if (el) el.style.display = 'none';
  });
  const target = document.getElementById(page + 'Page');
  if (target) target.style.display = 'block';

  if (page === 'shop') loadShopProducts(currentCategory);
  if (page === 'cart') loadCart();
}

function showShop(category) {
  currentCategory = category;
  document.getElementById('shopTitle').textContent = category + "'s Collection";
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  showPage('shop');
  loadShopProducts(category);
}

// ─── Auth ───────────────────────────────────────────────────────────────────
function updateAuthUI() {
  if (token && username) {
    document.getElementById('authButtons').style.display = 'none';
    document.getElementById('userMenu').style.display = 'flex';
    document.getElementById('userMenu').style.alignItems = 'center';
    document.getElementById('usernameDisplay').textContent = 'Hi, ' + username;
  } else {
    document.getElementById('authButtons').style.display = 'flex';
    document.getElementById('userMenu').style.display = 'none';
  }
}

async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.style.display = 'none';

  if (!email || !password) {
    errEl.textContent = 'Please fill in all fields.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const res = await fetch(API + '/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');

    token = data.token;
    username = data.username;
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    updateAuthUI();
    updateCartBadge();
    showPage('home');
    showToast('Welcome back, ' + username + '!', 'success');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.style.display = 'block';
  }
}

async function register() {
  const username = document.getElementById('regUsername').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('registerError');
  const successEl = document.getElementById('registerSuccess');
  errEl.style.display = 'none';
  successEl.style.display = 'none';

  if (!username || !email || !password) {
    errEl.textContent = 'Please fill in all fields.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const res = await fetch(API + '/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');

    successEl.textContent = 'Account created! Please login.';
    successEl.style.display = 'block';
    setTimeout(() => showPage('login'), 1500);
  } catch (e) {
    errEl.textContent = e.message;
    errEl.style.display = 'block';
  }
}

function logout() {
  token = null; username = null;
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  updateAuthUI();
  document.getElementById('cartBadge').textContent = '0';
  showPage('home');
  showToast('Logged out successfully');
}

// ─── Products ────────────────────────────────────────────────────────────────
async function loadFeaturedProducts() {
  try {
    const res = await fetch(API + '/api/products');
    const products = await res.json();
    const featured = products.slice(0, 8);
    renderProducts(featured, 'featuredProducts');
  } catch (e) {
    document.getElementById('featuredProducts').innerHTML = '<p style="color:#999;text-align:center;padding:40px">Could not load products. Make sure the server is running.</p>';
  }
}

async function loadShopProducts(category) {
  const url = (category && category !== 'all')
    ? API + '/api/products?category=' + category
    : API + '/api/products';
  try {
    const res = await fetch(url);
    const products = await res.json();
    renderProducts(products, 'shopProducts');
    document.getElementById('shopTitle').textContent =
      (category && category !== 'all') ? category + "'s Collection" : 'All Products';
  } catch (e) {
    document.getElementById('shopProducts').innerHTML = '<p style="color:#999;padding:40px">Could not load products.</p>';
  }
}

function renderProducts(products, containerId) {
  const container = document.getElementById(containerId);
  if (!products.length) {
    container.innerHTML = '<p style="color:#999;padding:40px;text-align:center">No products found.</p>';
    return;
  }
  container.innerHTML = products.map(p => `
    <div class="product-card">
      <div class="product-img">
        <img src="${p.image_url}" alt="${p.name}"
          onerror="this.parentElement.innerHTML='<div class=\\'product-img-placeholder\\'><i class=\\'fas fa-tshirt\\'></i></div>'"
        />
      </div>
      <div class="product-info">
        <div class="product-category">${p.main_category} · ${p.sub_category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">${parseFloat(p.price).toFixed(2)}</div>
        <button class="btn btn-cart" onclick="addToCart(${p.id}, '${p.name.replace(/'/g,"\\'")}')">
          <i class="fas fa-cart-plus"></i> Add to Cart
        </button>
      </div>
    </div>
  `).join('');
}

function filterCategory(category) {
  currentCategory = category;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  loadShopProducts(category);
}

// ─── Cart ────────────────────────────────────────────────────────────────────
async function addToCart(productId, productName) {
  if (!token) {
    showToast('Please login to add items to cart', 'error');
    showPage('login');
    return;
  }
  try {
    const res = await fetch(API + '/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    if (!res.ok) throw new Error('Failed to add');
    showToast(productName + ' added to cart!', 'success');
    updateCartBadge();
  } catch (e) {
    showToast('Could not add item to cart', 'error');
  }
}

async function updateCartBadge() {
  if (!token) return;
  try {
    const res = await fetch(API + '/api/cart/count', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();
    document.getElementById('cartBadge').textContent = data.count || 0;
  } catch (e) {}
}

async function loadCart() {
  if (!token) {
    document.getElementById('cartItems').innerHTML = '';
    document.getElementById('emptyCart').style.display = 'block';
    document.getElementById('cartSummary').style.display = 'none';
    document.getElementById('emptyCart').innerHTML = `
      <i class="fas fa-lock fa-3x"></i>
      <p>Please login to view your cart</p>
      <button class="btn btn-primary" onclick="showPage('login')">Login</button>
    `;
    return;
  }
  try {
    const res = await fetch(API + '/api/cart', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const items = await res.json();

    if (!items.length) {
      document.getElementById('cartItems').innerHTML = '';
      document.getElementById('emptyCart').innerHTML = `
        <i class="fas fa-shopping-cart fa-3x"></i>
        <p>Your cart is empty</p>
        <button class="btn btn-primary" onclick="showPage('shop')">Continue Shopping</button>
      `;
      document.getElementById('emptyCart').style.display = 'block';
      document.getElementById('cartSummary').style.display = 'none';
      return;
    }

    document.getElementById('emptyCart').style.display = 'none';
    document.getElementById('cartSummary').style.display = 'block';

    let total = 0;
    document.getElementById('cartItems').innerHTML = items.map(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      return `
        <div class="cart-item">
          <img class="cart-item-img" src="${item.image_url}" alt="${item.name}"
            onerror="this.src='';this.style.background='#f0f0f0'"/>
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p>${item.main_category} · Qty: ${item.quantity}</p>
          </div>
          <div class="cart-item-price">₹${parseFloat(itemTotal).toFixed(2)}</div>
          <button class="btn btn-danger" onclick="removeFromCart(${item.id})">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      `;
    }).join('');
    document.getElementById('cartTotal').textContent = '₹' + total.toFixed(2);
  } catch (e) {
    showToast('Could not load cart', 'error');
  }
}

async function removeFromCart(itemId) {
  try {
    await fetch(API + '/api/cart/' + itemId, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    loadCart();
    updateCartBadge();
    showToast('Item removed from cart');
  } catch (e) {}
}

async function placeOrder() {
  const address = document.getElementById('deliveryAddress').value.trim();
  if (!address) {
    showToast('Please enter a delivery address', 'error');
    return;
  }
  try {
    const res = await fetch(API + '/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ address })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    showToast('Order #' + data.order_id + ' placed successfully!', 'success');
    updateCartBadge();
    setTimeout(() => showPage('home'), 1500);
  } catch (e) {
    showToast(e.message || 'Could not place order', 'error');
  }
}

// ─── Toast ───────────────────────────────────────────────────────────────────
function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast show ' + type;
  setTimeout(() => toast.className = 'toast', 3000);
}
