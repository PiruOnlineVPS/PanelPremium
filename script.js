(() => {
  "use strict";

  const PRICES = {
    7: {1:3500,2:6000,3:8000,4:10000},
    15:{1:5000,2:9000,3:12000,4:15000},
    30:{1:6500,2:12000,3:16000,4:20000},
    60:{1:12000,2:22000,3:31000,4:40000}
  };

  const MP_URL = "https://link.mercadopago.com.ar/pirunet";
  const WA_NUMBER = "5493844546841";

  const money = n =>
    "$ " + Number(n).toLocaleString("es-AR");

  const $ = id => document.getElementById(id);

  let selectedDays = 7;
  let selectedDevices = 1;
  let mode = "buy";
  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem("pirunetCart") || "[]");
    if (!Array.isArray(cart)) cart = [];
  } catch (_) {
    cart = [];
  }

  let toastTimer;

  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(
      () => el.classList.remove("show"), 2600
    );
  }

  function saveCart() {
    try {
      localStorage.setItem("pirunetCart", JSON.stringify(cart));
    } catch (_) {}
  }

  function updateSelection() {
    $("unitPrice").textContent =
      `${selectedDays} días · ${money(PRICES[selectedDays][selectedDevices])}`;

    $("summaryDuration").textContent =
      `${selectedDays} días`;

    $("summaryDevices").textContent = selectedDevices;

    $("summaryTotal").textContent =
      money(PRICES[selectedDays][selectedDevices]);

    $("modeHint").textContent =
      mode === "buy"
        ? "Nueva cuenta"
        : "Renovación de cuenta existente";
  }

  document.querySelectorAll("[data-days]").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedDays = Number(btn.dataset.days);

      document.querySelectorAll("[data-days]").forEach(x => {
        x.classList.toggle("active", x === btn);
      });

      updateSelection();
    });
  });

  document.querySelectorAll("[data-devices]").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedDevices = Number(btn.dataset.devices);

      document.querySelectorAll("[data-devices]").forEach(x => {
        x.classList.toggle("active", x === btn);
      });

      updateSelection();
    });
  });

  document.querySelectorAll(".purchase-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      mode = btn.dataset.mode;

      document.querySelectorAll(".purchase-tab").forEach(x => {
        const active = x === btn;
        x.classList.toggle("active", active);
        x.setAttribute("aria-selected", String(active));
      });

      updateSelection();
    });
  });

  function renderCart() {
    $("cartCount").textContent = cart.length;
    $("drawerCartCount").textContent = `(${cart.length})`;

    $("cartTotal").textContent = money(
      cart.reduce((sum, item) => sum + item.price, 0)
    );

    if (!cart.length) {
      $("cartItems").innerHTML =
        '<div class="empty-cart">Tu carrito está vacío.<br><a href="#tienda">Elegí tu primer plan</a></div>';

      saveCart();
      return;
    }

    $("cartItems").innerHTML = cart.map((item, index) => `
      <div class="cart-line">
        <div>
          <b>${item.days} días · ${item.devices} dispositivo${item.devices > 1 ? "s" : ""}</b>
          <small>${item.mode === "renew" ? "Renovación" : "Nueva cuenta"}</small>
          <button class="remove-item" data-remove="${index}">Eliminar</button>
        </div>
        <strong>${money(item.price)}</strong>
      </div>
    `).join("");

    $("cartItems").querySelectorAll("[data-remove]").forEach(btn => {
      btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.remove), 1);
        renderCart();
      });
    });

    saveCart();
  }

  function addToCart() {
    cart.push({
      days: selectedDays,
      devices: selectedDevices,
      price: PRICES[selectedDays][selectedDevices],
      mode
    });

    renderCart();
    toast("Plan agregado al carrito.");
  }

  $("addToCart").addEventListener("click", addToCart);

  function openDrawer(which) {
    const drawer = $(which === "menu" ? "menuDrawer" : "cartDrawer");
    const back = $(which === "menu" ? "menuBackdrop" : "cartBackdrop");

    drawer.classList.add("open");
    back.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer(which) {
    $(which === "menu" ? "menuDrawer" : "cartDrawer")
      .classList.remove("open");

    $(which === "menu" ? "menuBackdrop" : "cartBackdrop")
      .classList.remove("show");

    document.body.style.overflow = "";
  }

  $("menuOpen").addEventListener("click", () => openDrawer("menu"));
  $("menuClose").addEventListener("click", () => closeDrawer("menu"));
  $("menuBackdrop").addEventListener("click", () => closeDrawer("menu"));

  $("cartOpen").addEventListener("click", () => {
    renderCart();
    openDrawer("cart");
  });

  $("cartClose").addEventListener("click", () => closeDrawer("cart"));
  $("cartBackdrop").addEventListener("click", () => closeDrawer("cart"));

  document.querySelectorAll(".menu-links a").forEach(a => {
    a.addEventListener("click", () => closeDrawer("menu"));
  });

  function openCheckout() {
    if (!cart.length) {
      toast("Agregá al menos un plan al carrito.");
      return;
    }

    closeDrawer("cart");

    const hasRenew = cart.some(item => item.mode === "renew");

    $("renewFields").classList.toggle("hidden", !hasRenew);

    $("checkoutIntro").textContent = hasRenew
      ? "Completá los datos de la cuenta que querés renovar."
      : "Revisá tu pedido antes de continuar a Mercado Pago.";

    const total = cart.reduce(
      (sum, item) => sum + item.price, 0
    );

    $("checkoutSummary").innerHTML =
      cart.map(item => `
        <div class="summary-row">
          <span>${item.days} días · ${item.devices} disp. · ${item.mode === "renew" ? "Renovación" : "Nueva cuenta"}</span>
          <b>${money(item.price)}</b>
        </div>
      `).join("") +
      `
        <div class="summary-row total-row">
          <span>Total</span>
          <strong>${money(total)}</strong>
        </div>
      `;

    $("checkoutBackdrop").classList.add("show");
    document.body.style.overflow = "hidden";
  }

  $("continuePurchase").addEventListener("click", openCheckout);
  $("cartCheckout").addEventListener("click", openCheckout);

  function closeCheckout() {
    $("checkoutBackdrop").classList.remove("show");
    document.body.style.overflow = "";
  }

  $("checkoutClose").addEventListener("click", closeCheckout);

  $("checkoutBackdrop").addEventListener("click", e => {
    if (e.target === $("checkoutBackdrop")) {
      closeCheckout();
    }
  });

  $("payAndReport").addEventListener("click", () => {
    if (!cart.length) {
      toast("Tu carrito está vacío.");
      closeCheckout();
      return;
    }

    const hasRenew = cart.some(item => item.mode === "renew");

    const user = $("renewUser").value.trim();
    const phone = $("renewPhone").value.trim();

    if (hasRenew && (!user || !phone)) {
      toast("Completá el usuario y el WhatsApp para renovar.");
      return;
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price, 0
    );

    const lines = cart.map((item, i) =>
      `${i + 1}. ${item.days} días | ${item.devices} dispositivo(s) | ${item.mode === "renew" ? "Renovación" : "Nueva cuenta"} | ${money(item.price)}`
    ).join("\n");

    let message =
      `Hola, PiruNet VPS. Quiero informar un pedido:\n\n${lines}\n\nTotal: ${money(total)}`;

    if (hasRenew) {
      message +=
        `\n\nDatos para renovación:\nUsuario: ${user}\nWhatsApp: ${phone}`;
    }

    message +=
      "\n\nVoy a realizar el pago mediante Mercado Pago. Adjunto el comprobante para que puedan verificarlo.";

    const wa =
      "https://wa.me/" + WA_NUMBER +
      "?text=" + encodeURIComponent(message);

    window.open(MP_URL, "_blank");
    window.open(wa, "_blank");

    closeCheckout();

    toast("Se abrió Mercado Pago y WhatsApp. Enviá el mensaje con tu comprobante.");
  });

  $("supportProblem").addEventListener("input", () => {
    $("supportCount").textContent =
      $("supportProblem").value.length + " / 2000";
  });

  $("supportWhatsApp").addEventListener("click", () => {
    const problem = $("supportProblem").value.trim();

    if (!problem) {
      toast("Describí brevemente tu problema.");
      $("supportProblem").focus();
      return;
    }

    const msg =
      "Hola, necesito ayuda con PiruNet VPS.\n\nMi problema:\n" +
      problem;

    window.open(
      "https://wa.me/" + WA_NUMBER +
      "?text=" + encodeURIComponent(msg),
      "_blank"
    );
  });

  $("referralSubmit").addEventListener("click", () => {
    const phone = $("referralPhone").value.trim();

    if (!phone) {
      toast("Ingresá el número de la persona recomendada.");
      $("referralPhone").focus();
      return;
    }

    if (!$("referralConfirm").checked) {
      toast("Confirmá que la compra ya se concretó.");
      return;
    }

    const msg =
      `Hola, quiero solicitar la verificación de un cupón del programa de referidos de PiruNet VPS.\n\nNúmero de WhatsApp de la persona recomendada: ${phone}\n\nConfirmo que la persona ya concretó su compra. Solicito que revisen si corresponde el cupón del 30%.`;

    window.open(
      "https://wa.me/" + WA_NUMBER +
      "?text=" + encodeURIComponent(msg),
      "_blank"
    );
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeDrawer("menu");
      closeDrawer("cart");
      closeCheckout();
    }
  });

  updateSelection();
  renderCart();

})();
