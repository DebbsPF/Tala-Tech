# Tala Tech — E-Commerce UI Prototype

Laboratory Activity 2: Designing a Web-Based E-Commerce UI Prototype.

Tala Tech ("tala" means *star* in Filipino) is a fictional online gadget store for Filipino students, creators and professionals. It is a working front-end prototype built with plain HTML, CSS and JavaScript. It has no backend, no build step and no installed dependencies.

## How to run

1. Open `index.html` in any modern browser (Chrome, Edge or Firefox). Double-clicking the file works.
2. You need an internet connection for the product photos (served by Unsplash) and the fonts. Everything else runs offline.

Your cart, saved items, browsing history and orders are stored in your browser's **localStorage**. To start fresh, clear the site data, or use *Reset my browsing data* in the "How Tala AI Picks works" dialog.

## Pages

| # | Page | File | Highlights |
|---|------|------|------------|
| 1 | Home | `index.html` | Hero, search with live suggestions, categories, featured / new / top-rated tabs, promo banners, deal of the day, AI picks, recently viewed |
| 2 | Product Catalog | `catalog.html` | Search, category / price / rating / stock / sale filters, 7 sort options, filter chips, filters stay in the URL |
| 3 | Product Details | `product.html?id=…` | Image gallery with zoom, price and savings, stock status, colour options, quantity selector, add to cart / buy now, specs, reviews with a review form, similar products |
| 4 | Shopping Cart | `cart.html` | Change quantities, remove with undo, customer info, delivery address and contact, delivery option, promo codes, subtotal / delivery fee / total, payment method, place order |
| 5 | Checkout | `checkout.html` | Order review with edit links, payment details per method, terms, Confirm Order, confirmation screen with order number and delivery timeline, printable receipt |

## Try the demo

- **Promo codes:** `TALA10` (10% off, max ₱3,000), `FREESHIP` (free standard delivery), `YEAREND500` (₱500 off orders ₱10,000+).
- **Demo card:** `4242 4242 4242 4242`, any future expiry date (MM/YY), any 3-digit CVV.
- **Payments are simulated.** No real transaction happens and no card number is stored; only the last 4 digits are kept for the receipt.

## Emerging technology: "Tala AI Picks" (simulated)

Recommendations on the Home, Product and Cart pages come from a **rule-based simulation** in `js/ai.js`. It is not a trained machine-learning model. It:

- builds an interest profile from the products you view, add to cart and save (recent activity counts more);
- scores every product on category match, shared features (tags), similar price range, rating and popularity;
- for the cart, suggests products that go well with what is already in it (for example, a case for a phone);
- shows a match percentage and the reason for each pick, and limits picks to 2 per category so results stay varied.

Use the **"How it works"** button next to any AI section to see your profile or reset it.

## Project structure

```
index.html  catalog.html  product.html  cart.html  checkout.html
css/styles.css          design system and all page styles
js/data.js              product catalogue (22 products, 6 categories)
js/store.js             cart, wishlist, pricing, header/footer, shared UI
js/ai.js                simulated recommendation engine
js/validate.js          form validation rules
js/pages/*.js           one script per page
assets/                 logo, favicon, image fallback
```

---

## Draft write-ups for submission

Treat these as drafts: edit them in your own words before you submit.

### CO1: Application of IT/ICT concepts (about 140 words)

Tala Tech applies core IT and ICT concepts to model a real online shopping experience. The interface follows HCI principles: a consistent visual hierarchy, clear navigation on every page, immediate feedback through toasts and a live cart counter, and error prevention through form validation that explains how to fix each problem. Data is managed on the client side: the product catalogue is structured data, and the cart, saved items and orders persist through the browser's localStorage, standing in for a database. The site is responsive, so the same pages work on phones, tablets and desktops. It is also accessible, with keyboard navigation, screen-reader labels and reduced-motion support. The checkout separates information entry, review and confirmation, mirroring how real e-commerce systems process an order. Simulated payment methods (cash on delivery, e-wallets, cards and bank transfer) reflect common Philippine digital payment options.

### CO3: Technology impact analysis (about 210 words)

Tala Tech uses a simulated AI recommendation engine to show how personalisation affects e-commerce. The engine observes which products a shopper views, saves and adds to the cart, builds an interest profile, and ranks other products by category, features, price range and popularity. Every pick shows a reason, such as "Because you viewed Pulse Pods Pro", so the user understands why it appears.

The positive impact is significant. Recommendations reduce the time shoppers spend searching, help them discover compatible accessories, and can increase sales for businesses. For small Filipino retailers, this kind of personalisation lets them compete with larger platforms.

There are also risks. Recommendation systems depend on collecting behaviour data, which raises privacy concerns, especially under the Philippine Data Privacy Act of 2012. They can create "filter bubbles" that show shoppers only what they already like, and they can encourage impulse buying. Biased or opaque algorithms can unfairly favour certain products or sellers.

The prototype addresses these issues by design. All data stays on the user's own device, and recommendations explain themselves. Users can view and reset their profile at any time. A diversity rule also limits picks per category. A real deployment would need informed consent, secure data storage and regular checks for bias.
