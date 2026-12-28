# Forever E-commerce + Admiro-inspired React Admin

## What is included?
- **myapp/** — your original Forever React storefront (Create React App). The layout and original assets are retained. Home, Collection, Product Details now call the shared product API; a read-only JSON fallback is available when the backend is unavailable. The original Admin Panel link opens the new Admin application. Cart now supports a basic cash-on-delivery order request.
- **Admin/** — React + Vite admin app, built from the supplied Admiro theme assets and adapted to the Forever logo, catalog and actual data. React components are used instead of old HTML demo scripts. Sidebar, dashboard, add/edit/delete product, image upload, categories & product types, inventory, order details/status updates, customers derived from orders, login/logout.
- **Backend/** — new Node.js / Express API, with optional MongoDB persistence. No working backend was present in the supplied Forever ZIP. All product writes, order list/status changes and image uploads are protected by server-side admin sessions.
- **48 original products** are seeded on the first start. Category and type spelling was normalized to match the existing collection filters. One duplicate product ID was reassigned and one invalid type was corrected based on its product name. Original stock counts were not provided, so stock starts as untracked. No fictional orders or customers are seeded.

## Run locally (three VS Code terminals)
Extract and open the **forever-complete** folder. Use Node.js 20.19+ or 22.12+ (Node 24 works). Run:

### Terminal 1 — Backend
```powershell
cd Backend
npm install
npm run dev
```
The API is at http://localhost:5000. If no .env is configured, local JSON storage is used and a temporary administrator password is printed to the terminal. Copy the password from the backend terminal; email is admin@forever.local. Restarting the server without a configured password produces a new password.

To use MongoDB instead: make a .env file in Backend by copying .env.example. Set MONGO_URI=mongodb://127.0.0.1:27017/forever (or your Atlas URI), ADMIN_EMAIL and ADMIN_PASSWORD (your own strong password); start MongoDB first. Restart the server. The backend seeds product data in the chosen empty store on first start. Existing JSON-mode edits are NOT automatically migrated to MongoDB.
 
### Terminal 2 — Customer website
```powershell
cd myapp
npm install
npm start
```
Open http://localhost:3000. Existing CRA setup is preserved.

### Terminal 3 — Admin
```powershell
cd Admin
npm install
npm run dev
```
Open http://localhost:5174. Use the admin credentials from Terminal 1. In the storefront, click Admin Panel to open this same application.

If you use port numbers other than these defaults, copy the .env.example files in the respective apps and change the URLs and allowed origins.

## Test the integration
1. Login. Dashboard should show 48 products, zero orders.
2. Open Product list. Filter by Men/Women/Kids or Topwear/Bottomwear/Winterwear, or search by name.
3. Add product, choose an image file or URL, set price (USD), optional stock quantity and sizes. Publish.
4. Refresh the customer storefront /collection; the new product appears. Editing and deletion also update the shared API catalog.
5. View a product, add it to cart, proceed to checkout, fill delivery details, and submit a test cash-on-delivery order. Open Orders in admin, refresh, and follow Pending → Confirmed → Shipped → Delivered. Pending/Confirmed orders can be cancelled.
6. Inventory can be updated directly. Tracked inventory is reserved upon ordering, and restored upon cancellation when the product still exists with tracking enabled.
7. Customers reflects unique order emails, not registered accounts.

## Build
Admin: `npm run build` produces Admin/dist.
Storefront: `npm run build` produces myapp/build. Original CRA code has some lint warnings.
Backend: `npm start`.

## Important limitations / production setup
- This is a learning-project implementation, not a production-ready commerce platform. MongoDB storage uses one state document and serialized writes, designed for one backend process. For a larger store, migrate to normalized collections and transactions, use managed authentication/session storage and production monitoring.
- Local JSON mode is for development and writes Backend/data/runtime.json. Uploaded files are written in Backend/uploads. Do not commit these files or private .env. Real customer accounts, card/UPI payment, delivery integration, invoice, email and cart persistence are not implemented. The existing storefront's customer login is still a demo; product sizes are catalog metadata, and checkout uses product IDs/quantities rather than size variants.
- No real order or customer data was supplied. Initial counts and order/customer pages correctly start empty.
- Images that were present locally use local paths; the other original product image URLs still require internet access. Not all Admiro demo templates (weather, chat, maps etc.) are converted; only store-management pages are included.
- Use HTTPS, a strong administrator password, trusted CORS origins, durable image storage and database backup before deployment. Deploy backend separately, set React and Vite API URLs to the live backend, rebuild and configure SPA rewrites on hosting.
- Backend integration was tested using local persisted JSON mode. MongoDB mode needs a running MongoDB instance and your connection URL.

## Validation
- Admin production build passed. Browser test using the real local API passed login, product creation/edit/deletion, stock reservation, order status, customer list and mobile navigation.
- Storefront production build completed with existing lint warnings; loaded API data, navigated to product, added to cart and placed a real local test order.
- Removed the original redundant CDN React/ReactBootstrap scripts. Fresh build recommended using the supplied source.
- Test products, orders, temporary login credentials, generated builds and installed node_modules are not included.
