(() => {
  "use strict";

  // ==========================================
  // PIRUNET VPS — CONFIGURACIÓN
  // ==========================================

  const WHATSAPP = "5493844546841";
  const MERCADOPAGO = "https://link.mercadopago.com.ar/pirunet";

  const PRICES = {
    7:  { 1: 3500, 2: 6000, 3: 8000, 4: 10000 },
    15: { 1: 5000, 2: 9000, 3: 12000, 4: 15000 },
    30: { 1: 6500, 2: 12000, 3: 16000, 4: 20000 },
    60: { 1: 12000, 2: 22000, 3: 31000, 4: 40000 }
  };

  const DAYS_LABEL = {
    7: "7 días",
    15: "15 días",
    30: "1 mes",
    60: "2 meses"
  };

  const money = value =>
    "$" + Number(value).toLocaleString("es-AR");

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  // ==========================================
  // ESTADO
  // ==========================================

  let selectedDays = 30;
  let selectedDevices = 1;
  let purchaseMode = "buy";
  let cart = [];
  let checkoutItems = [];
  let checkoutMode = "buy";
  let toastTimer;

  // ==========================================
  // NOTIFICACIONES
  // ==========================================

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  // ==========================================
  // PRECIO Y SELECCIÓN DE PLAN
  // ==========================================

  function getPrice(days, devices) {
    return PRICES[days]?.[devices] || 0;
  }

  function updateSelection() {
    $$(".choice[data-days]").forEach(button => {
      button.classList.toggle(
        "active",
        Number(button.dataset.days) === selectedDays
      );
    });

    $$(".choice[data-devices]").forEach(button => {
      button.classList.toggle(
        "active",
        Number(button.dataset.devices) === selectedDevices
      );
    });

    const price = getPrice(selectedDays, selectedDevices);

    if ($("#unitPrice")) {
      $("#unitPrice").textContent =
        `${DAYS_LABEL[selectedDays]} · ${money(price)}`;
    }

    if ($("#summaryDuration")) {
      $("#summaryDuration").textContent = DAYS_LABEL[selectedDays];
    }

    if ($("#summaryDevices")) {
      $("#summaryDevices").textContent =
        selectedDevices +
        (selectedDevices === 1 ? " dispositivo" : " dispositivos");
    }

    if ($("#summaryTotal")) {
      $("#summaryTotal").textContent = money(price);
    }

    if ($("#modeHint")) {
      $("#modeHint").textContent =
        purchaseMode === "renew"
          ? "Seleccioná el plan que querés renovar."
          : "Tu nuevo servicio de PiruNet VPS.";
    }

    $$(".purchase-tab").forEach(tab => {
      tab.classList.toggle(
        "active",
        tab.dataset.mode === purchaseMode
      );
    });
  }

  $$(".choice[data-days]").forEach(button => {
    button.addEventListener("click", () => {
      const days = Number(button.dataset.days);

      if (!PRICES[days]) return;

      selectedDays = days;
      updateSelection();
    });
  });

  $$(".choice[data-devices]").forEach(button => {
    button.addEventListener("click", () => {
      const devices = Number(button.dataset.devices);

      if (![1, 2, 3, 4].includes(devices)) return;

      selectedDevices = devices;
      updateSelection();
    });
  });

  $$(".purchase-tab").forEach(button => {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode;

      if (mode !== "buy" && mode !== "renew") return;

      purchaseMode = mode;
      updateSelection();
    });
  });

  updateSelection();

  // ==========================================
  // CARRITO
  // ==========================================

  function updateCart() {
    const count = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );

    if ($("#cartCount")) {
      $("#cartCount").textContent = count;
    }

    if ($("#drawerCartCount")) {
      $("#drawerCartCount").textContent = `(${count})`;
    }

    const container = $("#cartItems");

    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="empty-cart">
          <div style="font-size:35px;margin-bottom:10px">🛒</div>
          <b>Tu carrito está vacío</b>
          <p>Elegí un plan para comenzar.</p>
        </div>
      `;
    } else {
      container.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div>
            <b>PiruNet VPS · ${DAYS_LABEL[item.days]}</b>
            <small>
              ${item.devices} ${item.devices === 1 ? "dispositivo" : "dispositivos"}
              ${item.quantity > 1 ? " · Cantidad: " + item.quantity : ""}
            </small>
          </div>

          <div class="cart-item-price">
            ${money(item.price * item.quantity)}
            <button
              class="remove-item"
              data-remove="${item.id}"
              type="button"
            >
              Eliminar
            </button>
          </div>
        </div>
      `).join("");
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if ($("#cartTotal")) {
      $("#cartTotal").textContent = money(total);
    }

    if ($("#cartCheckout")) {
      $("#cartCheckout").disabled = cart.length === 0;
    }

    updateCheckoutSummary();
  }

  function addToCart() {
    const price = getPrice(selectedDays, selectedDevices);

    if (!price) {
      showToast("No se pudo identificar el precio del plan.");
      return;
    }

    const existing = cart.find(item =>
      item.days === selectedDays &&
      item.devices === selectedDevices
    );

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        id: Date.now() + Math.random(),
        days: selectedDays,
        devices: selectedDevices,
        price,
        quantity: 1
      });
    }

    updateCart();
    showToast("Plan agregado al carrito.");
    openDrawer("cart");
  }

  $("#addToCart")?.addEventListener("click", addToCart);

  $("#cartItems")?.addEventListener("click", event => {
    const button = event.target.closest("[data-remove]");

    if (!button) return;

    const id = Number(button.dataset.remove);

    cart = cart.filter(item => item.id !== id);

    updateCart();
    showToast("Producto eliminado.");
  });

  // ==========================================
  // CARRITO Y MENÚ LATERAL
  // ==========================================

  function openDrawer(type) {
    const isCart = type === "cart";

    const drawer = isCart ? $("#cartDrawer") : $("#menuDrawer");
    const backdrop = isCart ? $("#cartBackdrop") : $("#menuBackdrop");

    if (drawer) drawer.classList.add("open");
    if (backdrop) backdrop.classList.add("open");

    document.body.style.overflow = "hidden";
  }

  function closeDrawer(type) {
    const isCart = type === "cart";

    const drawer = isCart ? $("#cartDrawer") : $("#menuDrawer");
    const backdrop = isCart ? $("#cartBackdrop") : $("#menuBackdrop");

    if (drawer) drawer.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");

    if (
      !$("#cartDrawer")?.classList.contains("open") &&
      !$("#menuDrawer")?.classList.contains("open") &&
      !$("#checkoutBackdrop")?.classList.contains("open")
    ) {
      document.body.style.overflow = "";
    }
  }

  $("#cartOpen")?.addEventListener("click", () => openDrawer("cart"));
  $("#menuOpen")?.addEventListener("click", () => openDrawer("menu"));

  $("#cartClose")?.addEventListener("click", () => closeDrawer("cart"));
  $("#menuClose")?.addEventListener("click", () => closeDrawer("menu"));

  $("#cartBackdrop")?.addEventListener("click", () => closeDrawer("cart"));
  $("#menuBackdrop")?.addEventListener("click", () => closeDrawer("menu"));

  // ==========================================
  // NAVEGACIÓN ENTRE PÁGINAS
  // ==========================================

  const pageIds = [
    "revendedores",
    "descargas",
    "soporte",
    "referidos",
    "comunidad",
    "servidores",
    "terminos",
    "privacidad"
  ];

  function showPage(hash, updateHistory = true) {
    const page = hash.replace("#", "");
    const target = document.getElementById(page);

    const isInternalPage =
      pageIds.includes(page) &&
      target &&
      target.classList.contains("extra-section");

    closeDrawer("menu");
    closeDrawer("cart");

    if (isInternalPage) {
      document.body.classList.add("page-open");

      $$(".extra-section").forEach(section => {
        section.classList.remove("active-page");
      });

      target.classList.add("active-page");

      window.scrollTo({ top: 0, behavior: "instant" });

      if (updateHistory && location.hash !== hash) {
        history.pushState(null, "", hash);
      }

      return;
    }

    document.body.classList.remove("page-open");

    $$(".extra-section").forEach(section => {
      section.classList.remove("active-page");
    });

    if (updateHistory && location.hash !== hash) {
      history.pushState(null, "", hash || "#inicio");
    }

    if (["tienda", "aplicacion", "preguntas"].includes(page)) {
      setTimeout(() => {
        document.getElementById(page)?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');

    if (!link) return;

    const hash = link.getAttribute("href");

    if (!hash || hash === "#") return;

    const page = hash.replace("#", "");

    if (
      pageIds.includes(page) ||
      ["inicio", "tienda", "aplicacion", "preguntas"].includes(page)
    ) {
      event.preventDefault();
      showPage(hash);
    }
  });

  window.addEventListener("popstate", () => {
    showPage(location.hash || "#inicio", false);
  });

  window.addEventListener("hashchange", () => {
    showPage(location.hash || "#inicio", false);
  });

  $$(".page-back").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      showPage("#inicio");
    });
  });

  // ==========================================
  // CHECKOUT
  // ==========================================

  function getItemsTotal(items) {
    return items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  function getCartTotal() {
    return getItemsTotal(cart);
  }

  function updateCheckoutSummary() {
    const summary = $("#checkoutSummary");

    if (!summary) return;

    if (checkoutItems.length === 0) {
      summary.innerHTML = "<p>No hay planes seleccionados.</p>";
      return;
    }

    summary.innerHTML = `
      ${checkoutItems.map(item => `
        <div class="summary-row">
          <span>
            ${DAYS_LABEL[item.days]} · ${item.devices} dispositivo(s)
            ${item.quantity > 1 ? " × " + item.quantity : ""}
          </span>
          <b>${money(item.price * item.quantity)}</b>
        </div>
      `).join("")}

      <div class="summary-row total-row">
        <span>Total</span>
        <strong>${money(getItemsTotal(checkoutItems))}</strong>
      </div>
    `;
  }

  function openCheckout(fromCart = false) {
    if (fromCart) {
      if (cart.length === 0) {
        showToast("Tu carrito está vacío.");
        return;
      }

      checkoutItems = cart.map(item => ({ ...item }));
    } else {
      const price = getPrice(selectedDays, selectedDevices);

      if (!price) {
        showToast("No se pudo identificar el precio del plan.");
        return;
      }

      checkoutItems = [{
        days: selectedDays,
        devices: selectedDevices,
        price,
        quantity: 1
      }];
    }

    checkoutMode = purchaseMode;

    closeDrawer("cart");

    const modal = $("#checkoutBackdrop");

    if (!modal) {
      showToast("No se encontró la ventana de compra.");
      return;
    }

    modal.classList.add("open");
    document.body.style.overflow = "hidden";

    updateCheckoutSummary();
    updateCheckoutMode();
  }

  function updateCheckoutMode() {
    const renewFields = $("#renewFields");

    if (renewFields) {
      renewFields.classList.toggle("hidden", checkoutMode !== "renew");
    }

    if ($("#checkoutTitle")) {
      $("#checkoutTitle").textContent =
        checkoutMode === "renew"
          ? "Renovar servicio"
          : "Finalizar compra";
    }

    if ($("#checkoutIntro")) {
      $("#checkoutIntro").textContent =
        checkoutMode === "renew"
          ? "Completá tus datos para identificar tu cuenta."
          : "Revisá tu pedido y continuá con el pago.";
    }
  }

  function closeCheckout() {
    $("#checkoutBackdrop")?.classList.remove("open");

    if (
      !$("#cartDrawer")?.classList.contains("open") &&
      !$("#menuDrawer")?.classList.contains("open")
    ) {
      document.body.style.overflow = "";
    }
  }

  // BOTÓN DEL CARRITO: COMPRA LOS PRODUCTOS AGREGADOS
  $("#cartCheckout")?.addEventListener("click", () => {
    openCheckout(true);
  });

  // BOTÓN DEL RESUMEN: COMPRA DIRECTAMENTE EL PLAN SELECCIONADO
  $("#continuePurchase")?.addEventListener("click", () => {
    openCheckout(false);
  });

  $("#checkoutClose")?.addEventListener("click", closeCheckout);

  $("#checkoutBackdrop")?.addEventListener("click", event => {
    if (event.target === $("#checkoutBackdrop")) {
      closeCheckout();
    }
  });

  // ==========================================
  // PAGAR Y ENVIAR PEDIDO POR WHATSAPP
  // ==========================================

  function payAndReport() {
    if (checkoutItems.length === 0) {
      showToast("No hay ningún plan para comprar.");
      return;
    }

    let user = "";
    let phone = "";

    if (checkoutMode === "renew") {
      user = $("#renewUser")?.value.trim() || "";
      phone = $("#renewPhone")?.value.trim() || "";

      if (!user || !phone) {
        showToast("Completá tu usuario y teléfono.");
        return;
      }
    }

    const total = getItemsTotal(checkoutItems);

    const details = checkoutItems.map(item =>
      `• ${DAYS_LABEL[item.days]} | ${item.devices} dispositivo(s) | Cantidad: ${item.quantity} | ${money(item.price * item.quantity)}`
    ).join("\n");

    const message = [
      "Hola, PiruNet VPS. Quiero realizar un pedido.",
      "",
      "📦 DETALLE DEL PEDIDO",
      details,
      "",
      `💰 Total: ${money(total)}`,
      `📝 Operación: ${checkoutMode === "renew" ? "Renovación" : "Nueva compra"}`,
      ...(checkoutMode === "renew"
        ? [
            "",
            `👤 Usuario: ${user}`,
            `📱 Teléfono: ${phone}`
          ]
        : []),
      "",
      "Realizaré el pago y envío este mensaje para informar mi pedido.",
      "Por favor, verificar la operación antes de activar el servicio."
    ];

    const whatsappUrl =
      "https://wa.me/" + WHATSAPP +
      "?text=" + encodeURIComponent(message.join("\n"));

    window.open(MERCADOPAGO, "_blank");
    window.open(whatsappUrl, "_blank");

    closeCheckout();

    showToast("Continuá el pago y enviá tu pedido por WhatsApp.");
  }

  $("#payAndReport")?.addEventListener("click", payAndReport);

  // ==========================================
  // SOPORTE POR WHATSAPP
  // ==========================================

  const supportProblem = $("#supportProblem");

  function updateSupportCount() {
    if ($("#supportCount") && supportProblem) {
      $("#supportCount").textContent =
        supportProblem.value.length + " / 2000";
    }
  }

  supportProblem?.addEventListener("input", updateSupportCount);

  updateSupportCount();

  $("#supportWhatsApp")?.addEventListener("click", () => {
    const problem = supportProblem?.value.trim() || "";

    if (!problem) {
      showToast("Escribí tu consulta antes de continuar.");
      return;
    }

    const message = [
      "Hola, PiruNet VPS. Necesito asistencia.",
      "",
      problem
    ].join("\n");

    window.open(
      "https://wa.me/" + WHATSAPP +
      "?text=" + encodeURIComponent(message),
      "_blank"
    );
  });

  // ==========================================
  // REFERIDOS
  // ==========================================

  $("#referralSubmit")?.addEventListener("click", () => {
    const clientPhone = $("#referralPhone")?.value.trim() || "";
    const referredPhone = $("#referralReferredPhone")?.value.trim() || "";
    const confirmed = $("#referralConfirm")?.checked || false;

    if (!clientPhone) {
      showToast("Ingresá el número de tu cliente.");
      return;
    }

    if (!referredPhone) {
      showToast("Ingresá el número de la persona referida.");
      return;
    }

    if (!confirmed) {
      showToast("Confirmá que la persona referida ya concretó su compra.");
      return;
    }

    const message = [
      "Hola, PiruNet VPS. Quiero solicitar la validación de mi referido para obtener el beneficio del 30%.",
      "",
      `📱 Mi número: ${clientPhone}`,
      `👤 Número del referido: ${referredPhone}`,
      "",
      "Solicito verificar que la compra se haya realizado correctamente para recibir mi cupón de descuento.",
      "",
      "¡Gracias!"
    ].join("\n");

    window.open(
      "https://wa.me/" + WHATSAPP +
      "?text=" + encodeURIComponent(message),
      "_blank"
    );
  });

  // ==========================================
  // CERRAR CON ESCAPE
  // ==========================================

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    closeDrawer("cart");
    closeDrawer("menu");
    closeCheckout();
  });

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  updateCart();

  if (location.hash) {
    showPage(location.hash, false);
  } else {
    document.body.classList.remove("page-open");
  }

})();
