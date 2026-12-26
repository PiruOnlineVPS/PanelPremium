const WHATSAPP = "5493844546841";

const plans = [
  { days: 7, prices: [3500, 6000, 8000, 10000] },
  { days: 15, prices: [5000, 9000, 12000, 15000] },
  { days: 30, prices: [6500, 12000, 16000, 20000] },
  { days: 60, prices: [12000, 22000, 31000, 40000] }
];

const cart = {};

const $ = id => document.getElementById(id);

const money = value =>
  "$" + value.toLocaleString("es-AR");

let selectedDevices = {
  7: 1,
  15: 1,
  30: 1,
  60: 1
};

const drawer = $("cartDrawer");
const backdrop = $("cartBackdrop");

// GENERAR PLANES

function renderPlans() {
  $("plansGrid").innerHTML = plans.map(plan => `
    <article class="plan-card ${plan.days === 30 ? "featured" : ""} reveal"
      data-days="${plan.days}">

      ${plan.days === 30
        ? '<div class="popular-tag">MÁS ELEGIDO</div>'
        : ""}

      <div class="plan-top">
        <span class="plan-label">
          ${plan.days === 30 ? "RECOMENDADO" :
            plan.days === 60 ? "AHORRO" :
            plan.days === 15 ? "PRÁCTICO" : "FLEXIBLE"}
        </span>

        <span class="plan-duration">
          ${plan.days} <small>días</small>
        </span>
      </div>

      <div class="plan-price" id="price-${plan.days}">
        ${money(plan.prices[0])}
      </div>

      <p class="plan-description">
        Elegí la cantidad de dispositivos.
      </p>

      <div class="device-title">DISPOSITIVOS</div>

      <div class="device-options">
        ${[1, 2, 3, 4].map(n => `
          <button type="button"
            class="device-option ${n === 1 ? "active" : ""}"
            data-days="${plan.days}"
            data-devices="${n}">
            ${n}
          </button>
        `).join("")}
      </div>

      <button class="select-button"
        type="button"
        data-add="${plan.days}">
        Agregar al carrito <span>＋</span>
      </button>

    </article>
  `).join("");

  document.querySelectorAll(".device-option").forEach(button => {
    button.addEventListener("click", () => {
      const days = Number(button.dataset.days);
      const devices = Number(button.dataset.devices);

      selectedDevices[days] = devices;

      const card = button.closest(".plan-card");

      card.querySelectorAll(".device-option").forEach(option => {
        option.classList.toggle(
          "active",
          Number(option.dataset.devices) === devices
        );
      });

      const plan = plans.find(p => p.days === days);

      $(`price-${days}`).textContent =
        money(plan.prices[devices - 1]);
    });
  });

  document.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      const days = Number(button.dataset.add);
      const devices = selectedDevices[days];

      const plan = plans.find(p => p.days === days);
      const price = plan.prices[devices - 1];

      const key = `${days}-${devices}`;

      if (!cart[key]) {
        cart[key] = {
          days,
          devices,
          price,
          qty: 0
        };
      }

      cart[key].qty++;

      button.innerHTML = 'Agregado <span>✓</span>';

      setTimeout(() => {
        button.innerHTML = 'Agregar al carrito <span>＋</span>';
      }, 1000);

      button.closest(".plan-card").classList.add("selected");

      renderCart();

      showToast(
        `Plan de ${days} días agregado (${devices} dispositivo${devices > 1 ? "s" : ""})`
      );
    });
  });

  observeReveals();
}

// CARRITO

function openCart() {
  drawer.classList.add("open");
  backdrop.classList.add("show");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  drawer.classList.remove("open");
  backdrop.classList.remove("show");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeCart();
});

// ACTUALIZAR CARRITO

function renderCart() {
  const entries = Object.entries(cart);

  const count = entries.reduce(
    (sum, [, p]) => sum + p.qty, 0
  );

  const total = entries.reduce(
    (sum, [, p]) => sum + p.price * p.qty, 0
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

  $("cartItems").innerHTML = entries.map(([key, p]) => `
    <div class="cart-item">
      <div>
        <strong>Plan de ${p.days} días</strong>
        <small>${p.devices} dispositivo${p.devices > 1 ? "s" : ""} · ${money(p.price)}</small>
        <small>Subtotal: ${money(p.price * p.qty)}</small>
      </div>

      <div class="item-controls">
        <button data-action="minus" data-key="${key}">−</button>
        <span>${p.qty}</span>
        <button data-action="plus" data-key="${key}">+</button>
      </div>
    </div>
  `).join("");
}

// SUMAR Y RESTAR

$("cartItems").addEventListener("click", e => {
  const button = e.target.closest("[data-action]");
  if (!button) return;

  const key = button.dataset.key;

  if (!cart[key]) return;

  if (button.dataset.action === "plus") {
    cart[key].qty++;
  } else {
    cart[key].qty--;
  }

  if (cart[key].qty <= 0) {
    delete cart[key];
  }

  renderCart();
});

// PEDIDO POR WHATSAPP

$("checkoutButton").addEventListener("click", () => {
  const entries = Object.values(cart);

  if (!entries.length) return;

  const total = entries.reduce(
    (sum, p) => sum + p.price * p.qty, 0
  );

  const lines = entries.map(p =>
    `• ${p.qty} x ${p.days} días - ${p.devices} dispositivo(s): ${money(p.price * p.qty)}`
  );

  const message = `
Hola, quiero realizar este pedido de PiruNet VPS:

${lines.join("\n")}

Total: ${money(total)}

¿Me indican cómo continuar con el pago?
`;

  window.open(
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,
    "_blank"
  );
});

// NOTIFICACIONES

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

let observer;

function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(el =>
      el.classList.add("visible")
    );
    return;
  }

  if (observer) observer.disconnect();

  observer = new IntersectionObserver(items => {
    items.forEach(item => {
      if (item.isIntersecting) {
        item.target.classList.add("visible");
        observer.unobserve(item.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".reveal:not(.visible)")
    .forEach(el => observer.observe(el));
}

// INICIAR

renderPlans();
renderCart();
