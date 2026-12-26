/* ============================================
   ShopSphere Admin — Complete Logic (FIXED)
   All 6 sections working: Overview, Products,
   Orders, Customers, Reports, Settings
   ============================================ */
(function () {
  "use strict";

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const money = n => "$" + Number(n).toFixed(2);

  let products = [];
  let orders = [];
  let customers = [];

  /* ---------- Demo Data ---------- */
  const demoOrders = [
    { id: "SS-1048", customer: "Olivia Rhye", email: "olivia@example.com", date: "Dec 26, 2026", amount: 128.00, status: "Delivered", items: 3, payment: "Card", address: "123 Main St, New York, NY" },
    { id: "SS-1047", customer: "Phoenix Baker", email: "phoenix@example.com", date: "Dec 26, 2026", amount: 84.50, status: "Processing", items: 2, payment: "PayPal", address: "456 Oak Ave, Austin, TX" },
    { id: "SS-1046", customer: "Lana Steiner", email: "lana@example.com", date: "Dec 25, 2026", amount: 212.00, status: "Delivered", items: 4, payment: "Card", address: "789 Pine Rd, Seattle, WA" },
    { id: "SS-1045", customer: "Demi Wilkinson", email: "demi@example.com", date: "Dec 25, 2026", amount: 56.00, status: "Pending", items: 1, payment: "Card", address: "321 Elm St, Denver, CO" },
    { id: "SS-1044", customer: "Candice Wu", email: "candice@example.com", date: "Dec 24, 2026", amount: 340.00, status: "Delivered", items: 5, payment: "Card", address: "654 Maple Dr, Boston, MA" },
    { id: "SS-1043", customer: "Natali Craig", email: "natali@example.com", date: "Dec 24, 2026", amount: 175.50, status: "Shipped", items: 2, payment: "PayPal", address: "987 Cedar Ln, Portland, OR" },
    { id: "SS-1042", customer: "Drew Cano", email: "drew@example.com", date: "Dec 23, 2026", amount: 92.00, status: "Delivered", items: 2, payment: "Card", address: "147 Birch Blvd, Miami, FL" },
    { id: "SS-1041", customer: "Orlando Diggs", email: "orlando@example.com", date: "Dec 23, 2026", amount: 445.00, status: "Cancelled", items: 6, payment: "Card", address: "258 Spruce St, Chicago, IL" }
  ];

  const demoCustomers = [
    { id: 1, name: "Olivia Rhye", email: "olivia@example.com", phone: "+1 555-0101", orders: 12, spent: 1840.00, joined: "Jan 2025", status: "Active", avatar: "OR", color: "#e8f0ec" },
    { id: 2, name: "Phoenix Baker", email: "phoenix@example.com", phone: "+1 555-0102", orders: 8, spent: 920.50, joined: "Mar 2025", status: "Active", avatar: "PB", color: "#faf0ea" },
    { id: 3, name: "Lana Steiner", email: "lana@example.com", phone: "+1 555-0103", orders: 15, spent: 2650.00, joined: "Nov 2024", status: "VIP", avatar: "LS", color: "#e8eef7" },
    { id: 4, name: "Demi Wilkinson", email: "demi@example.com", phone: "+1 555-0104", orders: 3, spent: 180.00, joined: "Aug 2025", status: "Active", avatar: "DW", color: "#f5f0e0" },
    { id: 5, name: "Candice Wu", email: "candice@example.com", phone: "+1 555-0105", orders: 22, spent: 4120.00, joined: "Jun 2024", status: "VIP", avatar: "CW", color: "#f0e8f5" },
    { id: 6, name: "Natali Craig", email: "natali@example.com", phone: "+1 555-0106", orders: 6, spent: 745.50, joined: "Feb 2025", status: "Active", avatar: "NC", color: "#e8f5f0" },
    { id: 7, name: "Drew Cano", email: "drew@example.com", phone: "+1 555-0107", orders: 4, spent: 310.00, joined: "May 2025", status: "Inactive", avatar: "DC", color: "#f5e8e8" },
    { id: 8, name: "Orlando Diggs", email: "orlando@example.com", phone: "+1 555-0108", orders: 9, spent: 1280.00, joined: "Sep 2024", status: "Active", avatar: "OD", color: "#e8f0f5" }
  ];

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2200);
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
    const wrap = $("#modalWrap");
    if (wrap) wrap.classList.remove("open");
  }
  const modalCloseBtn = $("#modalClose");
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  const modalWrapEl = $("#modalWrap");
  if (modalWrapEl) {
    modalWrapEl.addEventListener("click", e => {
      if (e.target.id === "modalWrap") closeModal();
    });
  }

  /* ============================================
     NAVIGATION
     ============================================ */
  function switchAdminSection(name) {
    $$(".admin-view-section").forEach(section => {
      section.classList.toggle("active", section.id === "admin-" + name);
    });
    $$(".side-link[data-admin]").forEach(btn => {
      btn.classList.toggle("selected", btn.dataset.admin === name);
    });
    window.scrollTo(0, 0);
  }

  function wireNavigation() {
    // Sidebar buttons
    $$(".side-link[data-admin]").forEach(btn => {
      btn.addEventListener("click", () => switchAdminSection(btn.dataset.admin));
    });

    // "View all" links inside overview
    $$("[data-admin]").forEach(el => {
      if (!el.classList.contains("side-link")) {
        el.addEventListener("click", () => switchAdminSection(el.dataset.admin));
      }
    });
  }

  /* ============================================
     OVERVIEW
     ============================================ */
  function renderOverview() {
    const statOrders = $("#statOrders");
    const statCustomers = $("#statCustomers");
    const statProducts = $("#statProducts");
    if (statOrders) statOrders.textContent = orders.length;
    if (statCustomers) statCustomers.textContent = customers.length;
    if (statProducts) statProducts.textContent = products.length;

    const topList = $("#topProductsList");
    if (topList) {
      topList.innerHTML = products.slice(0, 4).map(p => `
        <div class="top-product">
          <img src="${p.image}" alt="">
          <div><b>${p.name}</b><small>${p.category}</small></div>
          <strong>${money(p.price)}</strong>
        </div>
      `).join("");
    }

    const overviewOrders = $("#overviewOrders");
    if (overviewOrders) {
      overviewOrders.innerHTML = orders.slice(0, 4).map(o => `
        <tr>
          <td><b>#${o.id}</b></td>
          <td>${o.customer}</td>
          <td>${o.date}</td>
          <td>${money(o.amount)}</td>
          <td><span class="status ${o.status.toLowerCase()}">${o.status}</span></td>
        </tr>
      `).join("");
    }
  }

  /* ============================================
     PRODUCTS
     ============================================ */
  let productCatFilter = "All";
  let productSearch = "";

  function renderProductsTable() {
    const table = $("#adminProductsTable");
    if (!table) return;

    let list = products.slice();
    if (productCatFilter !== "All") {
      list = list.filter(p => p.category === productCatFilter);
    }
    if (productSearch) {
      const q = productSearch.toLowerCase();
      list = list.filter(p =>
        (p.name + " " + p.category).toLowerCase().includes(q)
      );
    }

    table.innerHTML = list.map(p => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <img src="${p.image}" alt="" style="width:38px;height:38px;object-fit:cover;border-radius:6px">
            <b>${p.name}</b>
          </div>
        </td>
        <td>${p.category}</td>
        <td><b>${money(p.price)}</b></td>
        <td>★ ${p.rating}</td>
        <td>${p.tag ? `<span class="status delivered">${p.tag}</span>` : "—"}</td>
        <td><button class="table-action-btn" data-view-product="${p.id}">View</button></td>
      </tr>
    `).join("") || '<tr><td colspan="6" style="text-align:center;padding:40px;color:#888">No products found.</td></tr>';
  }

  function wireProducts() {
    $$("#adminProductTabs .admin-filter-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        $$("#adminProductTabs .admin-filter-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        productCatFilter = tab.dataset.productCat;
        renderProductsTable();
      });
    });

    const search = $("#adminProductSearch");
    if (search) {
      search.addEventListener("input", e => {
        productSearch = e.target.value;
        renderProductsTable();
      });
    }
  }

  /* ============================================
     ORDERS
     ============================================ */
  let orderStatusFilter = "All";
  let orderSearch = "";

  function renderOrdersTable() {
    const table = $("#ordersTable");
    if (!table) return;

    let list = orders.slice();
    if (orderStatusFilter !== "All") {
      list = list.filter(o => o.status === orderStatusFilter);
    }
    if (orderSearch) {
      const q = orderSearch.toLowerCase();
      list = list.filter(o =>
        (o.id + " " + o.customer + " " + o.email).toLowerCase().includes(q)
      );
    }

    table.innerHTML = list.map(o => `
      <tr>
        <td><b>#${o.id}</b></td>
        <td>
          <div class="order-customer">
            <div class="order-customer-avatar">${o.customer.split(" ").map(w => w[0]).join("").slice(0,2)}</div>
            <div><b>${o.customer}</b><small>${o.email}</small></div>
          </div>
        </td>
        <td>${o.date}</td>
        <td>${o.items} items</td>
        <td><b>${money(o.amount)}</b></td>
        <td><span class="status ${o.status.toLowerCase()}">${o.status}</span></td>
        <td><button class="table-action-btn" data-view-order="${o.id}">View</button></td>
      </tr>
    `).join("") || '<tr><td colspan="7" style="text-align:center;padding:40px;color:#888">No orders found.</td></tr>';
  }

  function wireOrders() {
    $$("#orderTabs .admin-filter-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        $$("#orderTabs .admin-filter-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        orderStatusFilter = tab.dataset.orderStatus;
        renderOrdersTable();
      });
    });

    const search = $("#orderSearch");
    if (search) {
      search.addEventListener("input", e => {
        orderSearch = e.target.value;
        renderOrdersTable();
      });
    }
  }

  /* ============================================
     CUSTOMERS
     ============================================ */
  let customerStatusFilter = "All";
  let customerSearch = "";

  function renderCustomersGrid() {
    const grid = $("#customersGrid");
    if (!grid) return;

    let list = customers.slice();
    if (customerStatusFilter !== "All") {
      list = list.filter(c => c.status === customerStatusFilter);
    }
    if (customerSearch) {
      const q = customerSearch.toLowerCase();
      list = list.filter(c =>
        (c.name + " " + c.email).toLowerCase().includes(q)
      );
    }

    grid.innerHTML = list.map(c => `
      <article class="customer-card">
        <div class="customer-card-top">
          <div class="customer-avatar-lg" style="background:${c.color}">${c.avatar}</div>
          <div>
            <h3>${c.name}</h3>
            <small>Joined ${c.joined}</small>
          </div>
        </div>
        <div class="customer-card-contact">
          <span>✉ ${c.email}</span>
          <span>☎ ${c.phone}</span>
        </div>
        <div class="customer-stats">
          <div class="customer-stat"><b>${c.orders}</b><span>Orders</span></div>
          <div class="customer-stat"><b>${money(c.spent)}</b><span>Spent</span></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <span class="badge badge-${c.status.toLowerCase()}">${c.status}</span>
          <button class="table-action-btn" data-view-customer="${c.id}">View profile</button>
        </div>
      </article>
    `).join("") || '<div class="admin-empty"><span class="empty-icon">♙</span>No customers found.</div>';
  }

  function wireCustomers() {
    $$("#customerTabs .admin-filter-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        $$("#customerTabs .admin-filter-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        customerStatusFilter = tab.dataset.customerStatus;
        renderCustomersGrid();
      });
    });

    const search = $("#customerSearch");
    if (search) {
      search.addEventListener("input", e => {
        customerSearch = e.target.value;
        renderCustomersGrid();
      });
    }
  }

  /* ============================================
     REPORTS
     ============================================ */
  function renderReports() {
    const reportOrders = $("#reportOrders");
    const reportAOV = $("#reportAOV");
    if (reportOrders) reportOrders.textContent = orders.length;

    if (reportAOV) {
      const total = orders.reduce((s, o) => s + o.amount, 0);
      const avg = orders.length ? total / orders.length : 0;
      reportAOV.textContent = money(avg);
    }

    // Order status counts
    const delivered = orders.filter(o => o.status === "Delivered").length;
    const processing = orders.filter(o => o.status === "Processing").length;
    const shipped = orders.filter(o => o.status === "Shipped").length;
    const other = orders.length - delivered - processing - shipped;

    const setText = (id, val) => {
      const el = $(id);
      if (el) el.textContent = val;
    };
    setText("#legendDelivered", delivered);
    setText("#legendProcessing", processing);
    setText("#legendShipped", shipped);
    setText("#legendOther", other);

    // Top products by revenue
    const topList = $("#reportTopProducts");
    if (topList) {
      const sorted = products.slice().sort((a, b) => b.price * b.rating - a.price * a.rating);
      topList.innerHTML = sorted.slice(0, 5).map((p, i) => `
        <div class="report-list-item">
          <div class="report-list-rank">${i + 1}</div>
          <div>
            <b>${p.name}</b>
            <small>${p.category} · ★ ${p.rating}</small>
          </div>
          <span class="report-list-value">${money(p.price)}</span>
        </div>
      `).join("");
    }
  }

  /* ============================================
     SETTINGS
     ============================================ */
  function wireSettings() {
    // Tab switching
    $$("#settingsTabs .settings-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        $$("#settingsTabs .settings-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        $$(".settings-panel").forEach(p => p.classList.remove("active"));
        const target = $("#settings-" + tab.dataset.settings);
        if (target) target.classList.add("active");
      });
    });

    // Forms
    const storeForm = $("#storeSettingsForm");
    if (storeForm) {
      storeForm.addEventListener("submit", e => {
        e.preventDefault();
        toast("Store settings saved ✓");
      });
    }

    const securityForm = $("#securityForm");
    if (securityForm) {
      securityForm.addEventListener("submit", e => {
        e.preventDefault();
        toast("Password updated ✓");
        securityForm.reset();
      });
    }
  }

  /* ============================================
     MODALS — Order / Customer / Product detail
     ============================================ */
  function wireDetailModals() {
    document.addEventListener("click", e => {
      const viewOrder = e.target.closest("[data-view-order]");
      const viewCustomer = e.target.closest("[data-view-customer]");
      const viewProduct = e.target.closest("[data-view-product]");

      if (viewOrder) {
        const o = orders.find(x => x.id === viewOrder.dataset.viewOrder);
        if (!o) return;
        openModal(`
          <p class="eyebrow">ORDER DETAIL</p>
          <h2>#${o.id}</h2>
          <p>Placed by ${o.customer} on ${o.date}.</p>
          <div class="order-detail-grid">
            <div class="order-detail-block">
              <h4>Customer</h4>
              <p><b>${o.customer}</b></p>
              <p>${o.email}</p>
            </div>
            <div class="order-detail-block">
              <h4>Shipping</h4>
              <p>${o.address || "—"}</p>
            </div>
            <div class="order-detail-block">
              <h4>Payment</h4>
              <p>${o.payment || "Card"}</p>
            </div>
            <div class="order-detail-block">
              <h4>Status</h4>
              <p><span class="status ${o.status.toLowerCase()}">${o.status}</span></p>
            </div>
          </div>
          <div class="order-items-list">
            <div class="order-item"><span>Items ordered</span><b>${o.items}</b></div>
            <div class="order-item"><span>Order total</span><b>${money(o.amount)}</b></div>
          </div>
        `);
      }

      if (viewCustomer) {
        const c = customers.find(x => x.id === Number(viewCustomer.dataset.viewCustomer));
        if (!c) return;
        openModal(`
          <p class="eyebrow">CUSTOMER PROFILE</p>
          <h2>${c.name}</h2>
          <p>Customer since ${c.joined}.</p>
          <div class="order-detail-grid">
            <div class="order-detail-block">
              <h4>Contact</h4>
              <p>${c.email}</p>
              <p>${c.phone}</p>
            </div>
            <div class="order-detail-block">
              <h4>Status</h4>
              <p><span class="badge badge-${c.status.toLowerCase()}">${c.status}</span></p>
            </div>
            <div class="order-detail-block">
              <h4>Orders</h4>
              <p><b>${c.orders}</b> orders placed</p>
            </div>
            <div class="order-detail-block">
              <h4>Total spent</h4>
              <p><b>${money(c.spent)}</b></p>
            </div>
          </div>
        `);
      }

      if (viewProduct) {
        const p = products.find(x => x.id === Number(viewProduct.dataset.viewProduct));
        if (!p) return;
        openModal(`
          <p class="eyebrow">PRODUCT DETAIL</p>
          <h2>${p.name}</h2>
          <p>${p.description || ""}</p>
          <div class="order-detail-grid">
            <div class="order-detail-block">
              <h4>Category</h4>
              <p>${p.category}</p>
            </div>
            <div class="order-detail-block">
              <h4>Price</h4>
              <p><b>${money(p.price)}</b></p>
            </div>
            <div class="order-detail-block">
              <h4>Rating</h4>
              <p>★ ${p.rating}</p>
            </div>
            <div class="order-detail-block">
              <h4>Tag</h4>
              <p>${p.tag || "—"}</p>
            </div>
          </div>
        `);
      }
    });
  }

  /* ============================================
     ADD PRODUCT action
     ============================================ */
  function wireAddProduct() {
    $$("[data-admin-action='add-product']").forEach(btn => {
      btn.addEventListener("click", () => {
        openModal(`
          <p class="eyebrow">STORE INVENTORY</p>
          <h2>Add a product</h2>
          <p>Demo products are added in this session.</p>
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
            <button class="primary-btn" type="submit">Save product ↗</button>
          </form>
        `);

        const form = $("#productForm");
        if (form) {
          form.addEventListener("submit", async ev => {
            ev.preventDefault();
            const f = Object.fromEntries(new FormData(form));
            const newProduct = {
              id: Date.now(),
              name: f.name,
              category: f.category,
              price: Number(f.price),
              rating: 5,
              tag: "NEW",
              description: "Newly added product.",
              image: f.image || "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=800&q=85"
            };
            products.push(newProduct);
            closeModal();
            renderOverview();
            renderProductsTable();
            renderReports();
            toast("Product added ✓");
          });
        }
      });
    });
  }

  /* ============================================
     INIT
     ============================================ */
  async function init() {
    // Load products from API/mock
    try {
      if (window.ShopAPI && typeof ShopAPI.getProducts === "function") {
        products = await ShopAPI.getProducts();
      } else if (window.ShopMockData && window.ShopMockData.products) {
        products = window.ShopMockData.products.slice();
      }
    } catch (err) {
      console.error("Products load failed:", err);
      products = [];
    }

    orders = demoOrders.slice();
    customers = demoCustomers.slice();

    // Wire everything FIRST so nav always works
    wireNavigation();
    wireProducts();
    wireOrders();
    wireCustomers();
    wireSettings();
    wireDetailModals();
    wireAddProduct();

    // Render everything
    renderOverview();
    renderProductsTable();
    renderOrdersTable();
    renderCustomersGrid();
    renderReports();

    // Make sure overview is visible on load
    switchAdminSection("overview");
  }

  // Wait for DOM
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();