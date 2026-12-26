// Load saved cart from localStorage (or start with an empty array)
let cart = JSON.parse(localStorage.getItem('northstarCart')) || [];

const itemSelect = document.getElementById('item');
const quantityInput = document.getElementById('quantity');
const addBtn = document.getElementById('add-to-cart-btn');
const clearBtn = document.getElementById('clear-cart-btn');
const cartItemsList = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const orderForm = document.querySelector('form');

// Save cart to browser storage and re-render the list
function saveAndRenderCart() {
  localStorage.setItem('northstarCart', JSON.stringify(cart));
  renderCart();
}

// Display items and calculate total price
function renderCart() {
  cartItemsList.innerHTML = '';
  let total = 0;

  if (cart.length === 0) {
    cartItemsList.innerHTML = '<li>Your cart is currently empty.</li>';
    cartTotalEl.textContent = '0.00';
    return;
  }

  cart.forEach((entry, index) => {
    const itemSubtotal = entry.price * entry.qty;
    total += itemSubtotal;

    const li = document.createElement('li');
    li.textContent = `${entry.qty}x ${entry.name} - $${itemSubtotal.toFixed(2)} `;

    // Add a remove button for each item
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
      cart.splice(index, 1);
      saveAndRenderCart();
    });

    li.appendChild(removeBtn);
    cartItemsList.appendChild(li);
  });

  cartTotalEl.textContent = total.toFixed(2);
}

// Handle "Add to Cart" click
addBtn.addEventListener('click', () => {
  const selectedOption = itemSelect.options[itemSelect.selectedIndex];
  const id = selectedOption.value;
  const name = selectedOption.text.split(' ($')[0];
  const price = parseFloat(selectedOption.dataset.price);
  const qty = parseInt(quantityInput.value, 10);

  if (qty < 1 ||(qty)) return;

  // If item is already in cart, increase its quantity
  const existingItem = cart.find(item => item.id === id);
  if (existingItem) {
    existingItem.qty += qty;
  } else {
    cart.push({ id, name, price, qty });
  }

  quantityInput.value = 1; // Reset quantity input
  saveAndRenderCart();
});

// Handle "Clear Cart" click
clearBtn.addEventListener('click', () => {
  cart = [];
  saveAndRenderCart();
});

// Prevent submitting an empty order & clear cart on submit
orderForm.addEventListener('submit', (e) => {
  if (cart.length === 0) {
    e.preventDefault();
    alert('Please add at least one item to your cart before placing an order.');
    return;
  }

  // Optional: attach cart data as a hidden input before sending to /submit-order
  const cartDataInput = document.createElement('input');
  cartDataInput.type = 'hidden';
  cartDataInput.name = 'cart_data';
  cartDataInput.value = JSON.stringify(cart);
  orderForm.appendChild(cartDataInput);

  // Clear saved cart after submission
  localStorage.removeItem('northstarCart');
});

// Render any previously saved cart when the page loads
renderCart();