# Space & Siment Ecommerce + Admin PRD

## Original Problem Statement
Build an ecommerce website for Space & Siment handcrafted concrete/cement products, art therapy sessions online/offline, events and workshops, with an admin panel and Razorpay payment integration. First create a super prompt, then after finalization create the ecommerce website. Website should be minimalistic with grey, white, and beige colors, and calming animations. User added: include search bar and make the complete website fully functional with admin panel setup.

## Architecture Decisions
- Frontend: React, React Router, Tailwind CSS, Framer Motion, lucide-react icons, sonner toasts.
- Backend: FastAPI with MongoDB using Motor.
- Database collections: products, sessions, events, orders.
- Payments: Razorpay-compatible checkout structure implemented in MOCKED/demo mode until real Razorpay keys are available.
- Cart: client-side cart persisted in localStorage for continuity across reloads.
- Admin: no auth barrier in MVP; admin routes available for internal management.

## User Personas
- Customer: browses handcrafted concrete products, searches catalog, books sessions/workshops, completes checkout.
- Studio Admin: manages product/session/event inventory, pricing, images, and order/payment statuses.
- Corporate Buyer: explores corporate gifting and workshop/event options.

## Core Requirements
- Minimal calming ecommerce storefront in grey/white/beige aesthetic.
- Product catalog with search, filters, detail pages, cart, checkout, and confirmation.
- Art therapy session booking for online/offline offerings.
- Workshop/event booking with seat/date details.
- Admin dashboard and CRUD for products, sessions, events.
- Admin orders management with order and payment status updates.
- MOCKED Razorpay payment flow storing mocked_paid status.
- Responsive layout with critical data-testid coverage.

## Implemented — 2026-06-21
- Built storefront: Home, Shop, Product Detail, Sessions, Events/Workshops, Search, Cart, Checkout, Order Confirmation.
- Built admin panel: Dashboard, Products CRUD, Sessions CRUD, Events CRUD, Orders search/status management.
- Built backend APIs for catalog/search, products, sessions, events, checkout, mock payment create/verify, admin dashboard, admin CRUD, admin orders.
- Seeded sample Space & Siment-inspired products, art therapy sessions, workshops, and events.
- Added persisted cart and bottom-right toasts to reduce header overlap.
- Verified flows through backend checks, Playwright screenshots, and testing agent.

## Testing Status
- Backend regression suite passed: 11/11.
- Frontend end-to-end flows passed: browsing, search, cart, checkout, MOCKED payment, order confirmation, admin dashboard, CRUD, order updates.
- Razorpay is intentionally MOCKED/demo mode; no real payment is charged.

## Prioritized Backlog
### P0
- Add real admin authentication before public use.
- Replace sample images/content with final Space & Siment product/session/event content.
- Add real Razorpay credentials and signature verification when ready.

### P1
- Add image upload/storage for admin-managed product images.
- Add email/SMS order confirmations.
- Add inventory reduction after confirmed product checkout.
- Add booking capacity checks for sessions/events.

### P2
- Add customer accounts and order history.
- Add coupons/gift cards.
- Add Instagram gallery/content sync if access/API is available.
- Add analytics for best-selling products and booking conversions.

## Next Tasks
1. Confirm real product names, prices, photos, and workshop calendar.
2. Add admin login protection.
3. Connect real Razorpay keys when payment activation is required.
4. Add upload-based media management for admin.


## Update — 2026-06-21 Admin Separation + Homepage Upgrade
- Added separate protected admin login at `/admin/login` with default credentials: admin@spaceandsiment.com / SpaceSiment@123.
- Protected admin dashboard, orders, and all admin CRUD endpoints with JWT bearer authentication.
- Added admin logout and persisted admin session token in localStorage.
- Upgraded homepage toward a Ripples Home-inspired editorial ecommerce style: large image-led hero, announcement bar, collection tiles, stronger product/storytelling sections.
- Added founder story for Krishita Krishnani: interior designer turned to art to make spaces feel alive with character and realism.
- Added full footer with explore links, studio contact block, Instagram link, and newsletter form.
- Added premium curated placeholder imagery for concrete objects, calm studio visuals, and hands-on art therapy/workshop making.

## Additional Backlog
### P0
- Replace curated placeholder imagery with original Space & Siment/Pinterest-approved brand photos if provided.
- Change JWT secret and admin password before public launch.

### P1
- Add founder portrait or studio shoot image once available.
- Add dedicated About/Founder page for deeper storytelling.


## Update — 2026-06-24 Full Website Editing Admin
- Renamed public brand from Space & Siment to Spaces and Siment across header, footer, admin, and default site content.
- Removed Admin link from public website header/mobile navigation; admin remains accessible directly at `/admin/login`.
- Added editable site content collection and public `/api/site-content` endpoint.
- Added protected admin Website Editor at `/admin/site-editor`.
- Admin can now edit: website name, announcement bar, homepage hero copy, banner image URLs, CTA labels, feature cards, product section heading, founder story, founder/studio images, offering/story sections, collection tiles, footer text/contact/newsletter, shop page heading, sessions page heading, and events page heading.
- Website reads content dynamically from MongoDB, so saved admin edits update the public site without code changes.
- Verified: public admin nav removed, brand shows Spaces and Siment, website editor loads with image previews and editable fields.


## Update — 2026-06-24 Visual Website Editor
- Replaced the manual Website Editor with a visual preview-based editor.
- Admin can click preview sections such as Brand, Hero, Feature Cards, Products, Founder Story, Offerings, Tiles, Footer, and Page Headings.
- The selected section opens editable controls on the right with contextual labels and image previews.
- Added Open Site shortcut and maintained Save Website action.
- Verified visual editor loads, clickable preview section selection works, editing fields works, and public website still shows Spaces and Siment with admin removed from public nav.
