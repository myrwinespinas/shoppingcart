const products = [
  {
    id: 1,
    name: 'Denim Pants',
    price: 45,
    image: 'denimpants.jpeg'
  },
  {
    id: 2,
    name: 'Jogging Pants',
    price: 35,
    image: 'joggingpants.jpeg'
  },
  {
    id: 3,
    name: 'Cropped Shirt',
    price: 20,
    image: 'croppedshirt.jpeg'
  },
  {
    id: 4,
    name: 'Trousers',
    price: 50,
    image: 'trousers.jpeg'
  },
  {
    id: 5,
    name: 'Polo Shirt',
    price: 30,
    image: 'poloshirt.jpeg'
  }
];

const cart = {
  items: {},
  count: 0,
  total: 0
};

const elements = {
  productGrid: document.getElementById('product-grid'),
  cartBadge: document.getElementById('cart-badge'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartItems: document.getElementById('cart-items'),
  cartCount: document.getElementById('cart-count'),
  cartTotal: document.getElementById('cart-total'),
  cartButton: document.getElementById('cart-button'),
  closeCart: document.getElementById('close-cart'),
  overlay: document.getElementById('overlay'),
  checkoutBtn: document.getElementById('checkout-btn'),
  clearCartBtn: document.getElementById('clear-cart-btn'),
  toast: document.getElementById('toast')
};

function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  const isInCart = cart.items[product.id];
  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div>
      <h3>${product.name}</h3>
    </div>
    <div class="product-footer">
      <span class="price">${formatCurrency(product.price)}</span>
      <button class="add-btn ${isInCart ? 'in-cart' : ''}" type="button" data-id="${product.id}" ${isInCart ? 'disabled' : ''}>${isInCart ? 'Already in Cart' : 'Add to Cart'}</button>
    </div>
  `;
  return card;
}

function renderProducts() {
  elements.productGrid.innerHTML = '';
  products.forEach(product => {
    elements.productGrid.appendChild(createProductCard(product));
  });
}

function updateCartCount() {
  elements.cartBadge.textContent = cart.count;
  elements.cartCount.textContent = cart.count;
}

function updateCartTotal() {
  elements.cartTotal.textContent = formatCurrency(cart.total);
}

function renderCartItems() {
  const items = Object.values(cart.items);
  if (!items.length) {
    elements.cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }

  elements.cartItems.innerHTML = items
    .map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="quantity-price">${item.quantity} × ${formatCurrency(item.price)}</p>
          <p class="subtotal">Subtotal: ${formatCurrency(item.price * item.quantity)}</p>
        </div>
        <div class="cart-item-actions">
          <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
          <button type="button" data-action="delete" data-id="${item.id}" aria-label="Delete item">×</button>
        </div>
      </div>
    `)
    .join('');
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const cartItem = cart.items[productId] || { ...product, quantity: 0 };
  cartItem.quantity += 1;
  cart.items[productId] = cartItem;

  cart.count += 1;
  cart.total += product.price;

  updateCartCount();
  updateCartTotal();
  renderCartItems();
  renderProducts();
  showToast(`${product.name} added to cart`);
}

function removeFromCart(productId) {
  const cartItem = cart.items[productId];
  if (!cartItem) return;

  cart.count -= 1;
  cart.total -= cartItem.price;
  cartItem.quantity -= 1;

  if (cartItem.quantity === 0) {
    delete cart.items[productId];
  }

  updateCartCount();
  updateCartTotal();
  renderCartItems();
  renderProducts();
}

function increaseQuantity(productId) {
  const cartItem = cart.items[productId];
  if (!cartItem) return;

  cartItem.quantity += 1;
  cart.count += 1;
  cart.total += cartItem.price;

  updateCartCount();
  updateCartTotal();
  renderCartItems();
}

function decreaseQuantity(productId) {
  const cartItem = cart.items[productId];
  if (!cartItem || cartItem.quantity <= 1) return removeFromCart(productId);

  cartItem.quantity -= 1;
  cart.count -= 1;
  cart.total -= cartItem.price;

  updateCartCount();
  updateCartTotal();
  renderCartItems();
}

function deleteFromCart(productId) {
  const cartItem = cart.items[productId];
  if (!cartItem) return;

  cart.count -= cartItem.quantity;
  cart.total -= cartItem.price * cartItem.quantity;
  delete cart.items[productId];

  updateCartCount();
  updateCartTotal();
  renderCartItems();
  renderProducts();
}

function clearCart() {
  cart.items = {};
  cart.count = 0;
  cart.total = 0;

  updateCartCount();
  updateCartTotal();
  renderCartItems();
  renderProducts();
  showToast('Cart cleared');
}

function openCart() {
  elements.cartDrawer.classList.add('open');
  elements.cartDrawer.classList.remove('hidden');
  if (elements.overlay) {
    elements.overlay.classList.remove('hidden');
  }
  elements.cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  elements.cartDrawer.classList.remove('open');
  if (elements.overlay) {
    elements.overlay.classList.add('hidden');
  }
  elements.cartDrawer.setAttribute('aria-hidden', 'true');
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.remove('hidden');
  elements.toast.classList.add('visible');

  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => {
    elements.toast.classList.remove('visible');
    elements.toast.classList.add('hidden');
  }, 1800);
}

function handleProductClick(event) {
  const button = event.target.closest('.add-btn');
  if (!button) return;
  const productId = Number(button.dataset.id);
  addToCart(productId);
}

function handleCartItemClick(event) {
  const action = event.target.dataset.action;
  const productId = Number(event.target.dataset.id);

  if (action === 'increase') {
    increaseQuantity(productId);
  }

  if (action === 'decrease') {
    decreaseQuantity(productId);
  }

  if (action === 'delete') {
    deleteFromCart(productId);
  }
}

function handleOverlayClick() {
  closeCart();
}

function handleCheckout() {
  if (cart.count === 0) {
    showToast('Add something to your cart first');
    return;
  }

  showToast('Checkout complete — thank you!');
  cart.items = {};
  cart.count = 0;
  cart.total = 0;
  updateCartCount();
  updateCartTotal();
  renderCartItems();
  closeCart();
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartCount();
  updateCartTotal();

  elements.productGrid.addEventListener('click', handleProductClick);
  elements.cartButton.addEventListener('click', openCart);
  elements.closeCart.addEventListener('click', closeCart);
  if (elements.overlay) {
    elements.overlay.addEventListener('click', handleOverlayClick);
  }
  elements.cartItems.addEventListener('click', handleCartItemClick);
  elements.checkoutBtn.addEventListener('click', handleCheckout);
  if (elements.clearCartBtn) {
    elements.clearCartBtn.addEventListener('click', clearCart);
  }
});
