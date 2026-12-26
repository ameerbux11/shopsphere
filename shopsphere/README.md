# ShopSphere — E-commerce Frontend

A responsive, portfolio-ready storefront built with **HTML, CSS and vanilla JavaScript**.

## Run locally
1. Extract the ZIP.
2. Open the `shopsphere` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code **Live Server** extension.

No build step or npm installation is required.

## Included
- Responsive storefront and product catalogue
- Category filters, search and sorting
- Wishlist saved in localStorage
- Shopping cart with quantity controls
- Demo checkout and order confirmation
- Newsletter interaction
- Store admin dashboard (`#admin`)
- Add-product demo flow
- API service layer separated from UI
- Vercel-ready static frontend

## Demo admin
Click **Store admin** in the footer. It is a frontend demo, not secured production admin authentication.

## Connect a real backend later
Edit `js/config.js`:
```js
window.SHOPSPHERE_CONFIG = {
  API_BASE_URL: "https://your-api-domain.com/api",
  USE_DEMO_DATA: false
};
```
The expected API endpoints are:
- `GET /api/products`
- `POST /api/products`
- `POST /api/orders`

Keep the response shapes compatible with the objects in `js/mock-data.js`. For MERN, implement these routes in Node.js/Express. For PHP + MySQL, implement the same routes in PHP. The frontend calls only `js/api.js`, so backend-specific code stays out of the UI.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: **Other**.
4. Build command: leave empty.
5. Output directory: `.` (project root).
6. Deploy.

For PHP + MySQL, host the PHP API on a PHP-capable host and set `API_BASE_URL` to that API URL. Vercel hosts this static frontend; it does not run PHP as a native Functions runtime.

## Notes
- Product photos use remote Unsplash image URLs and require internet access.
- Checkout, account sign-in and admin data are demo-only. No real payment is processed.
- Do not use the demo admin as a production admin panel without authentication and server-side authorization.
