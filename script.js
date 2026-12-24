/* =========================================
   NANNING COFFEE — STOREFRONT SCRIPT
   ========================================= */

// REPLACE with your actual Malaysian WhatsApp business number (country code 60, no + or spaces)
const WHATSAPP_NUMBER = '601169716978';
const CART_STORAGE_KEY = 'nanning_coffee_cart_v1';

// Product catalog (single source of truth)
const PRODUCTS = [
  {
    id: 'xpress',
    name: 'Nanning Coffee X-Press',
    shortName: 'X-Press',
    type: '2 in 1 Coffee',
    baseLabel: 'Coffee Base',
    baseValue: 'Robusta Based',
    sugar: '0 Sugar',
    weight: '25g per sachet',
    quantity: '5 Sachets per pack',
    price: 16.90,
    image: 'images/xpress.jpg',
    themeClass: 'theme-xpress',
    badge: '0 Sugar',
    description:
      'Enjoy a convenient Robusta-based coffee experience with zero sugar. Made for coffee lovers who appreciate a straightforward coffee experience.'
  },
  {
    id: 'buttercream',
    name: 'Nanning Coffee Buttercream',
    shortName: 'Buttercream',
    type: '3 in 1 Coffee',
    baseLabel: 'Coffee Base',
    baseValue: 'Robusta Based',
    sugar: '0 Sugar',
    weight: '30g per sachet',
    quantity: '5 Sachets per pack',
    price: 16.90,
    image: 'images/buttercream.jpg',
    themeClass: 'theme-buttercream',
    badge: 'Creamy & Smooth',
    description:
      'Experience the smooth and creamy character of Nanning Coffee Buttercream. A convenient Robusta-based coffee experience for your everyday coffee moments.'
  },
  {
    id: 'classic-aroma',
    name: 'Nanning Coffee Classic Aroma',
    shortName: 'Classic Aroma',
    type: 'Black Coffee',
    baseLabel: 'Coffee Blend',
    baseValue: 'Robusta and Liberica',
    sugar: null,
    weight: '10g per coffee bag',
    quantity: '10 Coffee Bags per pack',
    price: 12.50,
    image: 'images/classic-aroma.jpg',
    themeClass: 'theme-classic',
    badge: 'Coffee Bags',
    description:
      'Discover a distinctive blend of Robusta and Liberica coffee. Enjoy the character of Malaysian coffee in a convenient coffee bag format, designed for easy brewing.'
  }
];

// State
let cart = loadCart();

// DOM References
const navbar = document.getElementById('navbar');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navLinks = document.getElementById('navLinks');
const productsGrid = document.getElementById('productsGrid');
const cartCountEl = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartTotalEl = document.getElementById('cartTotal');
const proceedToCheckoutBtn = document.getElementById('proceedToCheckoutBtn');

const productModal = document.getElementById('productModal');
const closeProductModal = document.getElementById('closeProductModal');
const productModalContent = document.getElementById('productModalContent');

const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutModal = document.getElementById('closeCheckoutModal');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutItemsList = document.getElementById('checkoutItemsList');
const checkoutTotalAmount = document.getElementById('checkoutTotalAmount');

const contactForm = document.getElementById('contactForm');
const contactFeedback = document.getElementById('contactFeedback');
const toastEl = document.getElementById('toast');

// Helpers
function formatRM(amount) {
  return `RM${Number(amount).toFixed(2)}`;
}

function loadCart() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id);
}

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// Render Products Grid
function renderProducts() {
  productsGrid.innerHTML = PRODUCTS.map(
    (product) => `
      <article class="product-card ${product.themeClass} reveal">
        <div class="product-media">
          <span class="product-badge">${product.badge}</span>
          <div class="product-placeholder">
            <span class="placeholder-tag">Product Photo Placeholder</span>
            <strong>${product.name}</strong>
            <span class="placeholder-path">${product.image}</span>
          </div>
          <img
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
            onerror="this.style.display='none'"
          />
        </div>

        <div class="product-body">
          <p class="product-type">${product.type}</p>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-desc">${product.description}</p>

          <div class="product-specs">
            <span class="spec-pill">${product.baseValue}</span>
            ${product.sugar ? `<span class="spec-pill">${product.sugar}</span>` : ''}
            <span class="spec-pill">${product.weight}</span>
            <span class="spec-pill">${product.quantity}</span>
          </div>

          <div class="product-price-row">
            <span class="price-value">${formatRM(product.price)}</span>
            <span class="price-meta">per pack</span>
          </div>

          <div class="product-actions">
            <button
              class="btn ${product.id === 'buttercream' ? 'btn-outline-dark' : 'btn-outline-light'}"
              data-action="details"
              data-id="${product.id}"
            >
              Details
            </button>
            <button
              class="btn btn-gold"
              data-action="add"
              data-id="${product.id}"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `
  ).join('');

  // Observe newly created cards for scroll reveal
  observeReveals();
}

// Product Details Modal
function openProductDetails(id) {
  const product = getProductById(id);
  if (!product) return;

  productModalContent.innerHTML = `
    <div class="modal-product-image">
      <div class="product-placeholder" style="background: #F5EBDD; color: #352217;">
        <span class="placeholder-tag">Product Photo Placeholder</span>
        <strong>${product.name}</strong>
        <span class="placeholder-path">${product.image}</span>
      </div>
      <img
        src="${product.image}"
        alt="${product.name}"
        onerror="this.style.display='none'"
      />
    </div>
    <div class="modal-product-info">
      <p class="section-eyebrow">${product.type}</p>
      <h2 class="section-title" id="modalProductName" style="font-size: 2.3rem;">${product.name}</h2>
      <p style="color: #5f4f44;">${product.description}</p>

      <ul class="modal-spec-list">
        <li><span>Type</span><strong>${product.type}</strong></li>
        <li><span>${product.baseLabel}</span><strong>${product.baseValue}</strong></li>
        ${product.sugar ? `<li><span>Sugar</span><strong>${product.sugar}</strong></li>` : ''}
        <li><span>Weight</span><strong>${product.weight}</strong></li>
        <li><span>Quantity</span><strong>${product.quantity}</strong></li>
        <li><span>Price</span><strong>${formatRM(product.price)}</strong></li>
      </ul>

      <button class="btn btn-gold btn-full" id="modalAddToCartBtn">
        Add to Cart — ${formatRM(product.price)}
      </button>
    </div>
  `;

  document.getElementById('modalAddToCartBtn').addEventListener('click', () => {
    addToCart(product.id);
    closeModal(productModal);
    openCart();
  });

  openModal(productModal);
}

// Cart Functions
function addToCart(id) {
  const product = getProductById(id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${product.shortName} added to your coffee bag.`);
}

function updateQuantity(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderCart();
}

function calculateCartTotals() {
  let subtotal = 0;
  let totalItems = 0;

  cart.forEach((entry) => {
    const product = getProductById(entry.id);
    if (product) {
      subtotal += product.price * entry.qty;
      totalItems += entry.qty;
    }
  });

  return { subtotal, totalItems };
}

function renderCart() {
  const { subtotal, totalItems } = calculateCartTotals();
  cartCountEl.textContent = totalItems;
  cartSubtotalEl.textContent = formatRM(subtotal);
  cartTotalEl.textContent = formatRM(subtotal);
  proceedToCheckoutBtn.disabled = totalItems === 0;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <p>Your coffee bag is currently empty.</p>
        <a href="#products" class="btn btn-dark" id="emptyCartShopBtn">Explore Our Coffee</a>
      </div>
    `;
    const shopBtn = document.getElementById('emptyCartShopBtn');
    if (shopBtn) {
      shopBtn.addEventListener('click', closeCart);
    }
    return;
  }

  cartItemsEl.innerHTML = cart
    .map((entry) => {
      const product = getProductById(entry.id);
      if (!product) return '';
      return `
        <div class="cart-item">
          <div class="cart-item-thumb">
            <img src="${product.image}" alt="${product.shortName}" onerror="this.style.display='none'; this.parentElement.textContent='${product.shortName}';" />
          </div>
          <div>
            <div class="cart-item-top">
              <span class="cart-item-title">${product.name}</span>
              <button class="cart-remove-btn" data-cart-action="remove" data-id="${product.id}">Remove</button>
            </div>
            <p class="cart-item-price">${formatRM(product.price)} × ${entry.qty} = <strong>${formatRM(product.price * entry.qty)}</strong></p>
            <div class="qty-controls">
              <button class="qty-btn" data-cart-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">−</button>
              <span class="qty-value">${entry.qty}</span>
              <button class="qty-btn" data-cart-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

// Drawer & Modal Controls
function openCart() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openModal(modal) {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Checkout Summary & WhatsApp Generator
function openCheckout() {
  const { subtotal } = calculateCartTotals();
  checkoutItemsList.innerHTML = cart
    .map((entry) => {
      const product = getProductById(entry.id);
      if (!product) return '';
      return `
        <div class="checkout-item-row">
          <span>${product.name} × ${entry.qty}</span>
          <strong>${formatRM(product.price * entry.qty)}</strong>
        </div>
      `;
    })
    .join('');

  checkoutTotalAmount.textContent = formatRM(subtotal);
  closeCart();
  openModal(checkoutModal);
}

function handleWhatsAppCheckout(e) {
  e.preventDefault();
  if (cart.length === 0) return;

  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const { subtotal } = calculateCartTotals();

  const itemLines = cart
    .map((entry) => {
      const product = getProductById(entry.id);
      return `• ${product.name}\n  Qty: ${entry.qty} × ${formatRM(product.price)} = ${formatRM(product.price * entry.qty)}`;
    })
    .join('\n');

  const message =
    `Hello Nanning Coffee! I would like to place an order enquiry:\n\n` +
    `*Customer Details*\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Delivery Address: ${address}\n\n` +
    `*Selected Products*\n` +
    `${itemLines}\n\n` +
    `*Total Order Amount: ${formatRM(subtotal)}*\n\n` +
    `Please confirm availability and payment details. Thank you!`;

  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, '_blank', 'noopener,noreferrer');

  showToast('Opening WhatsApp with your formatted order enquiry...');
  closeModal(checkoutModal);
}

// Scroll Reveal Observer
function observeReveals() {
  const elements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((el) => observer.observe(el));
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  renderProducts();
  renderCart();
  observeReveals();

  // Navbar scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Mobile hamburger toggle
  hamburgerBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburgerBtn.classList.toggle('active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburgerBtn.classList.remove('active');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Product grid actions
  productsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'add') {
      addToCart(id);
    } else if (action === 'details') {
      openProductDetails(id);
    }
  });

  // Cart drawer controls
  openCartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cart-action]');
    if (!btn) return;
    const { cartAction, id } = btn.dataset;
    if (cartAction === 'increase') updateQuantity(id, 1);
    if (cartAction === 'decrease') updateQuantity(id, -1);
    if (cartAction === 'remove') removeFromCart(id);
  });

  proceedToCheckoutBtn.addEventListener('click', openCheckout);

  // Modal controls
  closeProductModal.addEventListener('click', () => closeModal(productModal));
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeModal(productModal);
  });

  closeCheckoutModal.addEventListener('click', () => closeModal(checkoutModal));
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) closeModal(checkoutModal);
  });

  checkoutForm.addEventListener('submit', handleWhatsAppCheckout);

  // Contact form handler
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const senderName = document.getElementById('contactName').value.trim();
    contactFeedback.textContent = `Thank you, ${senderName}! Your message has been recorded. For the fastest reply, please reach us via WhatsApp.`;
    contactForm.reset();
  });

  // Close modals/drawer with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeModal(productModal);
      closeModal(checkoutModal);
    }
  });
});
const chatFab = document.getElementById('chatFab');
const chatWidget = document.getElementById('chatWidget');
const closeChatBtn = document.getElementById('closeChatBtn');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');

chatFab.addEventListener('click', () => {
  chatWidget.classList.toggle('open');
});

closeChatBtn.addEventListener('click', () => {
  chatWidget.classList.remove('open');
});

function appendBubble(text, sender) {
  const div = document.createElement('div');
  div.className = `chat-bubble ${sender}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  appendBubble(text, 'user');
  chatInput.value = '';
  appendBubble('Thinking...', 'bot');
  const loadingBubble = chatMessages.lastChild;

  try {
    const response = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await response.json();
    loadingBubble.textContent = data.reply;
  } catch (err) {
    loadingBubble.textContent = 'Sorry, our coffee assistant is temporarily offline. Please reach us on WhatsApp!';
  }
});

