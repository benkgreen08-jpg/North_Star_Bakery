class CartManager {
  constructor(storageKey = 'northstarCart') {
    this.storageKey = storageKey;
    this.cart = this.loadCart();
  }

  loadCart() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to parse cart data:", e);
      return [];
    }
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cart));
  }

  addItem(item) {
    const existing = this.cart.find(i => i.id === item.id);
    if (existing) {
      existing.qty += item.qty;
    } // Validate input data
     if (!item.id || typeof item.price !== 'number' || item.qty < 1) return;
    else {
      this.cart.push(item);
    }
    this.save();
  }

  removeItem(index) {
    this.cart.splice(index, 1);
    this.save();
  }

  clear() {
    this.cart = [];
    localStorage.removeItem(this.storageKey);
  }

  get total() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }
}

// Initialization and DOM Binding
const cartManager = new CartManager();

const render = () => {
  const list = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const fragment = document.createDocumentFragment();

  list.innerHTML = '';
  
  if (cartManager.cart.length === 0) {
    list.innerHTML = '<li>Your cart is empty.</li>';
  } else {
    cartManager.cart.forEach((item, index) => {
      const li = document.createElement('li');
      li.textContent = `${item.qty}x ${item.name} - $${(item.price * item.qty).toFixed(2)} `;
      
      const btn = document.createElement('button');
      btn.textContent = 'Remove';
      btn.onclick = () => { cartManager.removeItem(index); render(); };
      
      li.appendChild(btn);
      fragment.appendChild(li);
    });
    list.appendChild(fragment);
  }

  totalEl.textContent = cartManager.total.toFixed(2);
};
/*
document.getElementById('add-to-cart-btn')?.addEventListener('click', () => {
  const select = document.getElementById('item');
  const qtyInput = document.getElementById('quantity');
  
  const option = select.options[select.selectedIndex];
  const qty = parseInt(qtyInput.value, 10);

  if (!option.value || isNaN(qty) || qty < 1) return;

  cartManager.addItem({
    id: option.value,
    name: option.text.split(' ($')[0],
    price: parseFloat(option.dataset.price),
    qty
  });
  
  qtyInput.value = 1;
  render();
});

document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
  cartManager.clear();
  render();
});

render();*/
document.getElementById('add-to-cart-btn')?.addEventListener('click', () => {
  const select = document.getElementById('item');
  const qtyInput = document.getElementById('quantity');
  
  // Capture selected option
  const option = select.options[select.selectedIndex];
  
  // Extract data attributes and values
  const id = option.value;
  const name = option.textContent.split(' ($')[0];
  const price = parseFloat(option.dataset.price); // This pulls the price from the HTML
  const qty = parseInt(qtyInput.value, 10);

  if (!id || isNaN(price) || isNaN(qty) || qty < 1) {
    alert("Please select a valid item and quantity.");
    return;
  }

  cartManager.addItem({ id, name, price, qty });
  
  // Reset UI
  qtyInput.value = 1;
  render();
});



/**
 * Updates the UI with the selected item's price.
 * @param {HTMLSelectElement} selectElement 
 * @param {HTMLElement} outputElement 
 */
const setupPriceCalculator = (selectElement, outputElement) => {
  if (!selectElement || !outputElement) return;

  selectElement.addEventListener('change', (event) => {
    const selectedOption = event.target.options[event.target.selectedIndex];
    const price = selectedOption.dataset.price;

    if (price) {
      outputElement.textContent = `Total Cost: $${price}`;
    } else {
      outputElement.textContent = '';
    }
  });
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('item');
  const display = document.getElementById('total-display');
  setupPriceCalculator(select, display);
});
