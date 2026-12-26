// PIRUNET VPS — PLANES, PRECIOS Y PEDIDO

const prices = {
  1: { 7: 3500, 15: 5000, 30: 6500, 60: 12000 },
  2: { 7: 6000, 15: 9000, 30: 12000, 60: 22000 },
  3: { 7: 8000, 15: 12000, 30: 16000, 60: 31000 },
  4: { 7: 10000, 15: 15000, 30: 20000, 60: 40000 }
};

const money = value =>
  '$' + value.toLocaleString('es-AR');

const deviceSelect = document.getElementById('devices');
const cards = document.querySelectorAll('.plan-card');
const modal = document.getElementById('checkoutModal');
const whatsappOrder = document.getElementById('whatsappOrder');

document.getElementById('year').textContent =
  new Date().getFullYear();

function updatePrices() {
  const count = Number(deviceSelect.value);

  cards.forEach(card => {
    const days = Number(card.dataset.days);

    card.querySelector('[data-price]').textContent =
      money(prices[count][days]);
  });
}

deviceSelect.addEventListener('change', updatePrices);

cards.forEach(card => {
  card.querySelector('.choose-btn').addEventListener('click', () => {
    const days = Number(card.dataset.days);
    const count = Number(deviceSelect.value);
    const price = prices[count][days];

    document.getElementById('summaryPlan').textContent =
      `${days} días`;

    document.getElementById('summaryDevices').textContent =
      `${count} ${count === 1 ? 'dispositivo' : 'dispositivos'}`;

    document.getElementById('summaryPrice').textContent =
      money(price);

    const message =
      `Hola, quiero contratar PiruNet VPS.%0A` +
      `Plan: ${days} días.%0A` +
      `Dispositivos: ${count}.%0A` +
      `Total: ${money(price)}.%0A` +
      `Adjunto mi comprobante de pago.`;

    whatsappOrder.href =
      `https://wa.me/5493844546841?text=${message}`;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

modal.querySelectorAll('[data-close]').forEach(element => {
  element.addEventListener('click', closeModal);
});

document.addEventListener('keydown', event => {
  if (
    event.key === 'Escape' &&
    modal.classList.contains('open')
  ) {
    closeModal();
  }
});

updatePrices();
