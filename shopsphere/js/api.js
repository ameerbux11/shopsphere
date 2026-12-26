// Backend adapter: UI calls this service, never a database directly.
window.ShopAPI = (() => {
  const demo = () => window.SHOPSPHERE_CONFIG.USE_DEMO_DATA;
  return {
    async getProducts() {
      if (demo()) return window.ShopMockData.products;
      const res = await fetch(`${SHOPSPHERE_CONFIG.API_BASE_URL}/products`);
      if (!res.ok) throw new Error("Could not load products");
      return res.json();
    },
    async createOrder(order) {
      if (demo()) {
        const orders = JSON.parse(localStorage.getItem("ss_demo_orders") || "[]");
        const saved = { id: `SS-${Date.now()}`, ...order, createdAt: new Date().toISOString() };
        orders.push(saved);
        localStorage.setItem("ss_demo_orders", JSON.stringify(orders));
        return saved;
      }
      const res = await fetch(`${SHOPSPHERE_CONFIG.API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      if (!res.ok) throw new Error("Order could not be placed");
      return res.json();
    },
    async createProduct(product) {
      if (demo()) return { id: Date.now(), ...product };
      const res = await fetch(`${SHOPSPHERE_CONFIG.API_BASE_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw new Error("Product could not be saved");
      return res.json();
    }
  };
})();