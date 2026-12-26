// PIRUNET VPS — PRECIOS Y CARRITO

const prices = {
  1: { 7: 3500, 15: 5000, 30: 6500, 60: 12000 },
  2: { 7: 6000, 15: 9000, 30: 12000, 60: 22000 },
  3: { 7: 8000, 15: 12000, 30: 16000, 60: 31000 },
  4: { 7: 10000, 15: 15000, 30: 20000, 60: 40000 }
};

const cart = [];

const money = amount =>
  '$' + amount.toLocaleString('es-AR');

const deviceSelect = document.getElementById('devices');
const cards = document.querySelectorAll('.plan-card');
const drawer = document.getElementById('cartDrawer');
const backdrop = document.getElementById('drawerBackdrop');

document.getElementById('year').textContent =
  new Date().getFullYear();

function updatePrices() {
  const devices = Number(deviceSelect.value);

  cards.forEach(card => {
    const days = Number(card.dataset.days);

    card.querySelector('[data-price]').textContent =
      money(prices[devices][days]);
  });
}

deviceSelect.addEventListener('change', updatePrices);

function addToCart(days) {
  const devices = Number(deviceSelect.value);
  const price = prices[devices][days];

  const existing = cart.find(item =>
    item.days === days && item.devices === devices
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      days,
      devices,
      price,
      quantity: 1
    });
  }

  renderCart();
  openCart();
}

function renderCart() {
  const itemsContainer = document.getElementById('cartItems');

  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = money(total);

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="cart-empty">
        <span>🛒</span>
        <b>Tu carrito está vacío</b>
        <small>Agregá un plan para continuar.</small>
      </div>
    `;

    document.getElementById('sendOrder').href = '#';
    return;
  }

  itemsContainer.innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <div>
        <strong>Plan de ${item.days} días</strong>
        <small>
          ${item.devices} ${item.devices === 1 ? 'dispositivo' : 'dispositivos'}
          · Cantidad: ${item.quantity}
        </small>
        <button class="remove-item" type="button" data-remove="${index}">
          Eliminar
        </button>
      </div>
      <div class="cart-row-price">
        ${money(item.price * item.quantity)}
      </div>
    </div>
  `).join('');

  itemsContainer.querySelectorAll('[data-remove]').forEach(button => {
    button.addEventListener('click', () => {
      cart.splice(Number(button.dataset.remove), 1);
      renderCart();
    });
  });

  const orderLines = cart.map(item =>
    `Plan ${item.days} días | ${item.devices} dispositivo(s) | Cantidad ${item.quantity} | ${money(item.price * item.quantity)}`
  );

  const message =
    `Hola, quiero contratar PiruNet VPS:%0A` +
    `${encodeURIComponent(orderLines.join('\n'))}` +
    `%0ATotal: ${money(total)}.%0A` +
    `Adjunto mi comprobante.`;

  document.getElementById('sendOrder').href =
    `https://wa.me/5493844546841?text=${message}`;
}

function openCart() {
  drawer.classList.add('open');
  backdrop.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  drawer.classList.remove('open');
  backdrop.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

cards.forEach(card => {
  card.querySelector('.add-cart').addEventListener('click', () => {
    addToCart(Number(card.dataset.days));
  });
});

document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeCart();
});

updatePrices();
renderCart();
