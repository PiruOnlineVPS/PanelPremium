const WHATSAPP = "5493844546841";

const cart = {};

const $ = (id) => document.getElementById(id);

const money = (value) =>
  "$" + value.toLocaleString("es-AR");

const drawer = $("cartDrawer");
const backdrop = $("cartBackdrop");

// ABRIR CARRITO

function openCart() {
  drawer.classList.add("open");
  backdrop.classList.add("show");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

// CERRAR CARRITO

function closeCart() {
  drawer.classList.remove("open");
  backdrop.classList.remove("show");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

// ACTUALIZAR CARRITO

function renderCart() {
  const entries = Object.values(cart);

  const count = entries.reduce(
    (s, p) => s + p.qty,
    0
  );

  const total = entries.reduce(
    (s, p) => s + p.price * p.qty,
    0
  );

  $("cartCount").textContent = count;
  $("cartTotal").textContent = money(total);

  $("checkoutButton").disabled = count === 0;

  if (!entries.length) {
    $("cartItems").innerHTML = `
      <div class="empty-cart">
        <span>🛒</span>
        <h3>Tu carrito está vacío</h3>
        <p>Elegí uno de nuestros planes para continuar.</p>
      </div>
    `;
    return;
  }

  $("cartItems").innerHTML = entries.map(p => `
    <div class="cart-item">
      <div>
        <strong>Plan de ${p.days} días</strong>
        <small>${money(p.price)} por unidad</small>
      </div>

      <div class="item-controls">
        <button data-action="minus" data-days="${p.days}">−</button>
        <span>${p.qty}</span>
        <button data-action="plus" data-days="${p.days}">+</button>
      </div>
    </div>
  `).join("");
}

// AGREGAR PLANES

document.querySelectorAll(".plan-card").forEach(card => {

  card.querySelector(".select-button")
    .addEventListener("click", () => {

      const days = Number(card.dataset.days);
      const price = Number(card.dataset.price);

      if (!cart[days]) {
        cart[days] = {
          days,
          price,
          qty: 0
        };
      }

      cart[days].qty++;

      card.classList.add("selected");

      card.querySelector(".select-button").innerHTML =
        'Agregado <span>✓</span>';

      setTimeout(() => {
        card.querySelector(".select-button").innerHTML =
          'Agregar al carrito <span>＋</span>';
      }, 1100);

      renderCart();

      showToast(
        `Plan de ${days} días agregado al carrito`
      );
    });

});

// SUMAR Y RESTAR CANTIDADES

$("cartItems").addEventListener("click", e => {

  const btn = e.target.closest("button[data-action]");

  if (!btn) return;

  const days = Number(btn.dataset.days);
  const item = cart[days];

  if (!item) return;

  if (btn.dataset.action === "plus") {
    item.qty++;
  } else {
    item.qty--;
  }

  if (item.qty <= 0) {
    delete cart[days];
  }

  renderCart();

});

// FINALIZAR PEDIDO POR WHATSAPP

$("checkoutButton").addEventListener("click", () => {

  const entries = Object.values(cart);

  if (!entries.length) return;

  const total = entries.reduce(
    (s, p) => s + p.price * p.qty,
    0
  );

  const lines = entries.map(p =>
    `• ${p.qty} x plan de ${p.days} días: ${money(p.price * p.qty)}`
  );

  const message = `
Hola, quiero realizar este pedido de PiruNet VPS:

${lines.join("\n")}

Total: ${money(total)}

¿Me indican cómo continuar con el pago?
`;

  window.open(
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener"
  );

});

// NOTIFICACIÓN

let toastTimer;

function showToast(message) {

  $("toast").textContent = message;

  $("toast").classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("toast").classList.remove("show");
  }, 2200);

}

// ANIMACIONES AL DESPLAZARSE

const observer = new IntersectionObserver(items => {

  items.forEach(item => {

    if (item.isIntersecting) {

      item.target.classList.add("visible");

      observer.unobserve(item.target);

    }

  });

}, {
  threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(el => {
  observer.observe(el);
});

// INICIALIZAR

renderCart();
