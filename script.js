const WHATSAPP = "5493844546841";
const DOWNLOAD_URL = "https://www.mediafire.com/file/a15224jxi7fc3ny/PiruNet_VPS_5.0.0.apk/file";
const MP_LINK = "https://link.mercadopago.com.ar/pirunet";

const prices = {
  7:  {1:3500, 2:6000, 3:8000, 4:10000},
  15: {1:5000, 2:9000, 3:12000, 4:15000},
  30: {1:6500, 2:12000, 3:16000, 4:20000},
  60: {1:12000, 2:22000, 3:31000, 4:40000}
};

let days = 7;
let devices = 1;
let cart = [];

const $ = s => document.querySelector(s);
const money = n => "$" + n.toLocaleString("es-AR");

const wa = message =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

function updateSelected() {
  $("#selectedLabel").textContent =
    `${days} días · ${devices} ${devices === 1 ? "dispositivo" : "dispositivos"}`;

  $("#selectedPrice").textContent = money(prices[days][devices]);
}

$("#durationChoices").addEventListener("click", e => {
  const b = e.target.closest("[data-days]");
  if (!b) return;

  days = Number(b.dataset.days);

  $("#durationChoices")
    .querySelectorAll(".choice")
    .forEach(x => x.classList.toggle("active", x === b));

  updateSelected();
});

$("#deviceChoices").addEventListener("click", e => {
  const b = e.target.closest("[data-devices]");
  if (!b) return;

  devices = Number(b.dataset.devices);

  $("#deviceChoices")
    .querySelectorAll(".choice")
    .forEach(x => x.classList.toggle("active", x === b));

  updateSelected();
});

function renderCart() {
  $("#cartCount").textContent = cart.length;

  $("#cartPill").textContent =
    `${cart.length} ${cart.length === 1 ? "producto" : "productos"}`;

  $("#cartItems").innerHTML = cart.length
    ? cart.map((x, i) => `
      <div class="cart-line">
        <span>${x.days} días · ${x.devices} disp.</span>
        <span>
          ${money(x.price)}
          <button data-remove="${i}" aria-label="Quitar">×</button>
        </span>
      </div>
    `).join("")
    : '<div class="empty-cart">Tu carrito está vacío.<br><small>Elegí un plan para comenzar.</small></div>';

  $("#cartTotal").textContent =
    money(cart.reduce((s, x) => s + x.price, 0));

  $("#checkoutBtn").disabled = !cart.length;
}

$("#addToCart").addEventListener("click", () => {
  cart.push({
    days,
    devices,
    price: prices[days][devices]
  });

  renderCart();
  toast("Plan agregado al carrito.");
});

$("#cartItems").addEventListener("click", e => {
  const b = e.target.closest("[data-remove]");
  if (!b) return;

  cart.splice(Number(b.dataset.remove), 1);
  renderCart();
});

$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return;

  const total = cart.reduce((s, x) => s + x.price, 0);

  const detail = cart.map(x =>
    `${x.days} días / ${x.devices} dispositivo(s): ${money(x.price)}`
  ).join("\n");

  const msg =
    `Hola, quiero continuar con la compra de PiruNet VPS.\n\n${detail}\n\nTotal: ${money(total)}\n\nYa voy a realizar el pago.`;

  window.open(MP_LINK, "_blank", "noopener");

  setTimeout(() => {
    window.open(wa(msg), "_blank", "noopener");
  }, 350);
});

function updatePageView() {
  const page = location.hash.replace("#", "") || "inicio";
  const homePages = ["inicio", "planes", "descargas"];
  const isHome = homePages.includes(page);

  document.body.classList.toggle("subpage", !isHome);

  document.querySelectorAll("main > section").forEach(section => {
    section.classList.toggle("is-active-page", section.id === page);
  });

  if (isHome) {
    document.querySelectorAll("main > section")
      .forEach(section => section.classList.remove("is-active-page"));
  }

  if (!isHome && !document.getElementById(page)) {
    location.hash = "#inicio";
  }
}

window.addEventListener("hashchange", updatePageView);
updatePageView();

$("#menu").addEventListener("click", e => {
  if (e.target.closest("a")) {
    $("#menu").classList.remove("open");
    $(".menu-toggle").setAttribute("aria-expanded", "false");
  }
});

$(".menu-toggle").addEventListener("click", () => {
  const open = $("#menu").classList.toggle("open");

  $(".menu-toggle").setAttribute(
    "aria-expanded",
    String(open)
  );
});

$(".cart-open").addEventListener("click", () => {
  $("#cartPanel").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

document.querySelectorAll('a[href*="mediafire"]').forEach(link => {
  link.href = DOWNLOAD_URL;
});

$("#resellerLink").href = wa(
  "Hola, quiero recibir información para ser revendedor de PiruNet VPS."
);

$("#supportLink").href = wa(
  "Hola, necesito ayuda con PiruNet VPS."
);

$("#recommendLink").href = wa(
  "Hola, quiero conocer PiruNet VPS para contratar el servicio."
);

$("#referralForm").addEventListener("submit", e => {
  e.preventDefault();

  const phone = $("#referredPhone").value.trim();

  if (!$("#purchaseConfirmed").checked) {
    toast("Confirmá que la compra ya se concretó.");
    return;
  }

  if (phone.replace(/\D/g, "").length < 8) {
    toast("Ingresá un número de celular válido.");
    return;
  }

  const msg =
    `Hola, quiero solicitar la verificación de un referido de PiruNet VPS.\n\nNúmero de celular de la persona recomendada: ${phone}\n\nConfirmo que la persona ya concretó su compra. Solicito que revisen si corresponde el cupón de descuento del 30%.`;

  window.open(wa(msg), "_blank", "noopener");
});

let toastTimer;

function toast(message) {
  const t = $("#toast");

  t.textContent = message;
  t.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    t.classList.remove("show");
  }, 2400);
}

updateSelected();
renderCart();
