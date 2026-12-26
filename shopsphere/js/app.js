/* ============================================
   ShopSphere — Main Application Logic
   Multi-page aware
   ============================================ */
const $ = s => document.querySelector(s);
const money = n => `$${Number(n).toFixed(2)}`;

let products = [];
let cart = JSON.parse(localStorage.getItem("ss_cart") || "[]");
let wishes = JSON.parse(localStorage.getItem("ss_wishes") || "[]");
let category = "All";

const toastEl = $("#toast");

/* ---------- Helpers ---------- */
function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function saveCart() {
  localStorage.setItem("ss_cart", JSON.stringify(cart));
  renderCart();
}

function cartQty() {
  return cart.reduce((n, x) => n + x.qty, 0);
}

/* ---------- Product rendering ---------- */
function productCardHTML(p) {
  const wished = wishes.includes(p.id);
  return `<article class="product-card">
    <div class="product-photo">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
      <button class="wish-btn ${wished ? "active" : ""}" data-wish="${p.id}" aria-label="Add to wishlist">${wished ? "♥" : "♡"}</button>
      <button class="quick-add" data-add="${p.id}">＋ ADD TO BAG</button>
    </div>
    <div class="product-info">
      <div class="product-meta">
        <div><h3>${p.name}</h3><p>${p.category}</p></div>
        <span class="price">${money(p.price)}</span>
      </div>
      <div class="rating">★★★★★ <span style="color:#999">(${p.rating})</span></div>
    </div>
  </article>`;
}

function renderProducts() {
  const grid = $("#productGrid");
  if (!grid) return;

  let list = [...products];
  const q = ($("#searchInput")?.value || "").toLowerCase();

  if (category !== "All") list = list.filter(p => p.category === category);
  if (q) list = list.filter(p =>
    (p.name + " " + p.category + " " + p.description).toLowerCase().includes(q)
  );

  const sort = $("#sortSelect")?.value;
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

  grid.innerHTML = list.map(productCardHTML).join("") ||
    '<p class="empty-cart">No products found. Try another search.</p>';
}

function renderFeatured() {
  const grid = $("#featuredGrid");
  if (!grid) return;
  // Show first 4 products on home page
  grid.innerHTML = products.slice(0, 4).map(productCardHTML).join("");
}

/* ---------- Cart rendering ---------- */
function renderCart() {
  const countEl = $("#cartCount");
  const drawerCount = $("#drawerCount");
  if (countEl) countEl.textContent = cartQty();
  if (drawerCount) drawerCount.textContent = `(${cartQty()})`;

  const itemsEl = $("#cartItems");
  if (!itemsEl) return;

  const items = cart
    .map(c => ({ ...products.find(p => p.id === c.id), qty: c.qty }))
    .filter(p => p.id);

  itemsEl.innerHTML = items.length
    ? items.map(p => `<div class="cart-row">
        <img src="${p.image}" alt="">
        <div>
          <h4>${p.name}</h4>
          <p>${money(p.price)}</p>
          <div class="qty-controls">
            <button data-qty="${p.id}" data-delta="-1">−</button>
            <span>${p.qty}</span>
            <button data-qty="${p.id}" data-delta="1">＋</button>
          </div>
        </div>
        <button class="remove" data-remove="${p.id}">Remove</button>
      </div>`).join("")
    : '<div class="empty-cart">Your bag is waiting for something lovely.</div>';

  const subtotalEl = $("#cartSubtotal");
  if (subtotalEl) {
    subtotalEl.textContent = money(items.reduce((n, p) => n + p.price * p.qty, 0));
  }
}

/* ---------- Cart actions ---------- */
function addToCart(id) {
  const found = cart.find(x => x.id === id);
  if (found) found.qty++;
  else cart.push({ id, qty: 1 });
  saveCart();
  toast("Added to your bag");
}

function openCart() {
  $("#cartDrawer")?.classList.add("open");
  $("#overlay")?.classList.add("show");
}

function closeCart() {
  $("#cartDrawer")?.classList.remove("open");
  $("#overlay")?.classList.remove("show");
}

/* ---------- Modal ---------- */
function openModal(html) {
  const wrap = $("#modalWrap");
  const content = $("#modalContent");
  if (!wrap || !content) return;
  content.innerHTML = html;
  wrap.classList.add("open");
}

function closeModal() {
  $("#modalWrap")?.classList.remove("open");
}

/* ---------- Checkout ---------- */
function checkout() {
  if (!cart.length) { toast("Your bag is empty"); return; }
  const total = cart.reduce((n, c) => {
    const p = products.find(p => p.id === c.id);
    return n + p.price * c.qty;
  }, 0);

  openModal(`
    <p class="eyebrow">ALMOST YOURS</p>
    <h2>Checkout</h2>
    <p>This is a demo checkout. No real payment will be taken.</p>
    <form id="checkoutForm" class="checkout-form">
      <label>First name<input name="firstName" required placeholder="Ameer"></label>
      <label>Last name<input name="lastName" required placeholder="Jalbani"></label>
      <label class="wide">Email address<input type="email" name="email" required placeholder="you@example.com"></label>
      <label class="wide">Shipping address<input name="address" required placeholder="Street address"></label>
      <label>City<input name="city" required placeholder="Hyderabad"></label>
      <label>Postal code<input name="postal" required placeholder="71000"></label>
      <div class="wide subtotal"><span>Order total</span><b>${money(total)}</b></div>
      <button class="primary-btn full-btn" type="submit">Place demo order ↗</button>
    </form>
  `);

  $("#checkoutForm").addEventListener("submit", async e => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    try {
      const order = await ShopAPI.createOrder({ customer: form, items: cart, total });
      cart = [];
      saveCart();
      closeModal();
      closeCart();
      openModal(`
        <div style="text-align:center;padding:20px 0">
          <div style="font-size:38px;color:#63866a">✓</div>
          <p class="eyebrow">ORDER CONFIRMED</p>
          <h2>Thank you, ${form.firstName}!</h2>
          <p>Your demo order <b>${order.id}</b> has been recorded in this browser.</p>
          <button class="primary-btn" id="doneBtn">Continue shopping ↗</button>
        </div>
      `);
      $("#doneBtn").onclick = closeModal;
    } catch (err) {
      toast(err.message);
    }
  });
}

/* ---------- Admin rendering ---------- */
function renderAdmin() {
  const countEl = $("#adminProductCount");
  const topEl = $("#topProductsList");
  if (countEl) countEl.textContent = products.length;
  if (topEl) {
    topEl.innerHTML = products.slice(0, 4).map(p => `
      <div class="top-product">
        <img src="${p.image}" alt="">
        <div><b>${p.name}</b><small>${p.category}</small></div>
        <strong>${money(p.price)}</strong>
      </div>
    `).join("");
  }
}

/* ---------- Event wiring ---------- */
function wireEvents() {
  // Product grid clicks (works for both #productGrid and #featuredGrid)
  document.querySelectorAll(".product-grid").forEach(grid => {
    grid.addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      const wish = e.target.closest("[data-wish]");
      if (add) addToCart(Number(add.dataset.add));
      if (wish) {
        const id = Number(wish.dataset.wish);
        wishes = wishes.includes(id)
          ? wishes.filter(x => x !== id)
          : [...wishes, id];
        localStorage.setItem("ss_wishes", JSON.stringify(wishes));
        renderProducts();
        renderFeatured();
        toast(wishes.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
      }
    });
  });

  // Cart item controls
  const cartItemsEl = $("#cartItems");
  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", e => {
      const qty = e.target.closest("[data-qty]");
      const remove = e.target.closest("[data-remove]");
      if (qty) {
        const id = Number(qty.dataset.qty);
        const item = cart.find(x => x.id === id);
        item.qty += Number(qty.dataset.delta);
        if (item.qty < 1) cart = cart.filter(x => x.id !== id);
        saveCart();
      }
      if (remove) {
        cart = cart.filter(x => x.id !== Number(remove.dataset.remove));
        saveCart();
      }
    });
  }

  // Category tabs (products page)
  const tabsEl = $("#categoryTabs");
  if (tabsEl) {
    tabsEl.addEventListener("click", e => {
      const tab = e.target.closest("[data-category]");
      if (!tab) return;
      category = tab.dataset.category;
      document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === tab));
      renderProducts();
    });
  }

  // Sort + search
  $("#sortSelect")?.addEventListener("change", renderProducts);
  $("#searchInput")?.addEventListener("input", () => {
    renderProducts();
    renderFeatured();
  });

  // Search toggle
  $("#searchToggle")?.addEventListener("click", () => {
    $("#searchStrip")?.classList.toggle("open");
    $("#searchInput")?.focus();
  });
  $("#closeSearch")?.addEventListener("click", () => {
    $("#searchStrip")?.classList.remove("open");
    const input = $("#searchInput");
    if (input) { input.value = ""; }
    renderProducts();
    renderFeatured();
  });

  // Cart drawer
  $("#cartToggle")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  $("#overlay")?.addEventListener("click", closeCart);
  $("#continueShopping")?.addEventListener("click", closeCart);
  $("#checkoutBtn")?.addEventListener("click", checkout);

  // Modal
  $("#modalClose")?.addEventListener("click", closeModal);
  $("#modalWrap")?.addEventListener("click", e => {
    if (e.target.id === "modalWrap") closeModal();
  });

  // Newsletter
  const newsletterForm = $("#newsletterForm");
  if (newsletterForm) {
    newsletterForm.onsubmit = e => {
      e.preventDefault();
      e.target.reset();
      toast("Thanks for subscribing!");
    };
  }

  // Contact form
  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      toast("Message sent! We'll be in touch soon.");
      e.target.reset();
    });
  }

  // Mobile menu
  $("#menuToggle")?.addEventListener("click", () => {
    $(".main-nav")?.classList.toggle("open");
  });

  // Admin add product
  const adminAddProduct = $("#adminAddProduct");
  if (adminAddProduct) {
    adminAddProduct.addEventListener("click", () => {
      openModal(`
        <p class="eyebrow">STORE INVENTORY</p>
        <h2>Add a product</h2>
        <p>Demo products are added in this session. Connect the API to save products permanently.</p>
        <form class="admin-form" id="productForm">
          <label>Product name<input name="name" required placeholder="Product name"></label>
          <label>Category
            <select name="category">
              <option>Technology</option>
              <option>Lifestyle</option>
              <option>Accessories</option>
            </select>
          </label>
          <label>Price (USD)<input name="price" type="number" min="1" required placeholder="49"></label>
          <label>Image URL<input name="image" type="url" placeholder="https://…"></label>
          <button class="primary-btn">Save product ↗</button>
        </form>
      `);

      $("#productForm").addEventListener("submit", async e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        const p = await ShopAPI.createProduct({
          name: f.name,
          category: f.category,
          price: Number(f.price),
          rating: 5,
          tag: "NEW",
          description: "Newly added product.",
          image: f.image || "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=800&q=85"
        });
        products = [...products, p];
        closeModal();
        renderAdmin();
        renderProducts();
        renderFeatured();
        toast("Product added to demo catalog");
      });
    });
  }
}

/* ---------- Init ---------- */
async function init() {
  wireEvents();
  try {
    products = await ShopAPI.getProducts();
    renderProducts();
    renderFeatured();
    renderCart();
    renderAdmin();
  } catch (e) {
    const grid = $("#productGrid") || $("#featuredGrid");
    if (grid) grid.innerHTML = "<p>Products could not be loaded. Please refresh.</p>";
  }
}

init();