/* ===== Jastip by Panda — cart logic (shared across all pages) =====
   Cart is stored in browser localStorage, so it persists as the user
   moves between catalog pages, until they submit or clear it.
*/

const CART_KEY = 'jastip_panda_cart';
const WA_NUMBER = '6289508406204';

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, name, priceRMB, category) {
  const cart = getCart();
  if (cart[id]) {
    cart[id].qty += 1;
  } else {
    cart[id] = { name, priceRMB, category, qty: 1 };
  }
  saveCart(cart);
  showAddedToast(name);
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
}

function setQty(id, qty) {
  const cart = getCart();
  if (!cart[id]) return;
  qty = parseInt(qty) || 0;
  if (qty <= 0) {
    delete cart[id];
  } else {
    cart[id].qty = qty;
  }
  saveCart(cart);
}

function cartItemCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
}

function cartTotalRMB() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, item) => sum + (item.priceRMB * item.qty), 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = cartItemCount();
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

function showAddedToast(name) {
  let toast = document.getElementById('cart-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'cart-toast';
    toast.className = 'cart-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = name + ' ditambahkan ke keranjang';
  toast.classList.add('show');
  clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 1800);
}

// Builds the WhatsApp message from current cart contents
function buildWhatsAppMessage(kursRMB) {
  const cart = getCart();
  const items = Object.values(cart);
  if (items.length === 0) return null;

  let lines = ['Halo Jastip by Panda, saya mau order:', ''];
  let totalRMB = 0;

  items.forEach((item, i) => {
    const subtotal = item.priceRMB * item.qty;
    totalRMB += subtotal;
    lines.push(`${i + 1}. ${item.name} x${item.qty} - ¥${subtotal.toFixed(0)}`);
  });

  lines.push('');
  lines.push(`Total: ¥${totalRMB.toFixed(0)}`);
  if (kursRMB) {
    const totalIDR = totalRMB * kursRMB;
    lines.push(`(estimasi Rp ${Math.round(totalIDR).toLocaleString('id-ID')}, belum termasuk ongkir & fee)`);
  }
  lines.push('');
  lines.push('Mohon info total akhir dan cara pembayarannya ya, terima kasih!');

  return lines.join('\n');
}

function submitCartToWhatsApp(kursRMB) {
  const message = buildWhatsAppMessage(kursRMB);
  if (!message) {
    alert('Keranjang kamu masih kosong. Pilih barang dulu ya!');
    return;
  }
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

// Run on every page load
document.addEventListener('DOMContentLoaded', updateCartBadge);
