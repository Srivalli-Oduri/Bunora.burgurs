/**
 * BUNORA — Cart, Wishlist & Single-Page Checkout Drawer (localStorage)
 */
(function () {
  // Clear any previous session wishlist/cart on page load so refresh starts clean
  try {
    localStorage.removeItem("bunora_cart_v1");
    localStorage.removeItem("bunora_wishlist_v1");
    localStorage.removeItem("bunora_promo_v1");
  } catch {}

  let memoryCart = [];
  let memoryWishlist = [];
  let memoryPromo = "";

  function findProduct(id) {
    return (window.BUNORA_PRODUCTS || []).find((p) => p.id === id);
  }

  function getCart() { return memoryCart; }
  function saveCart(cart) { memoryCart = cart; syncBadges(); }
  function getWishlist() { return memoryWishlist; }
  function saveWishlist(list) { memoryWishlist = list; syncBadges(); }
  function getPromo() { return memoryPromo; }

  function setPromo(code) {
    const clean = (code || "").trim().toUpperCase();
    if (!clean) {
      memoryPromo = "";
      return { ok: true, msg: "Promo removed." };
    }
    if (clean === "BUNORA20") {
      memoryPromo = clean;
      return { ok: true, msg: "BUNORA20 applied: Flat 20% OFF!" };
    }
    if (clean === "BOGO3") {
      if (getCartCount() < 3) return { ok: false, msg: "Add at least 3 burgers to unlock BOGO3." };
      memoryPromo = clean;
      return { ok: true, msg: "BOGO3 applied: 3rd burger FREE!" };
    }
    return { ok: false, msg: "Try BUNORA20 or BOGO3." };
  }

  function addToCart(productId, qty = 1) {
    const prod = findProduct(productId);
    if (!prod) return;
    const cart = getCart();
    const existing = cart.find((i) => i.id === productId);
    if (existing) existing.qty += Math.max(1, Number(qty) || 1);
    else cart.push({ id: productId, qty: Math.max(1, Number(qty) || 1) });
    saveCart(cart);
    if (window.showBunoraToast) window.showBunoraToast(`${prod.name} added to your order.`);
  }

  function removeFromCart(productId) {
    saveCart(getCart().filter((i) => i.id !== productId));
  }

  function updateQuantity(productId, delta) {
    const cart = getCart();
    const item = cart.find((i) => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(productId);
    else saveCart(cart);
  }

  function clearCart() {
    memoryPromo = "";
    saveCart([]);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function getDetailedCart() {
    return getCart()
      .map((item) => {
        const product = findProduct(item.id);
        return product ? { ...product, qty: item.qty, lineTotal: product.price * item.qty } : null;
      })
      .filter(Boolean);
  }

  function getTotals() {
    const items = getDetailedCart();
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const totalQty = items.reduce((s, i) => s + i.qty, 0);
    const promo = getPromo();

    let discount = 0;
    if (promo === "BUNORA20" && subtotal > 0) discount = Math.round(subtotal * 0.2);
    else if (promo === "BOGO3" && totalQty >= 3) {
      const prices = [];
      items.forEach((i) => { for (let k = 0; k < i.qty; k++) prices.push(i.price); });
      prices.sort((a, b) => a - b);
      for (let k = 0; k < Math.floor(prices.length / 3); k++) discount += prices[k];
    }

    const after = Math.max(0, subtotal - discount);
    const delivery = after === 0 || after >= 699 ? 0 : 49;
    return { items, subtotal, discount, delivery, grandTotal: after + delivery, totalQty, promo };
  }

  function toggleWishlist(productId) {
    const prod = findProduct(productId);
    if (!prod) return false;
    let list = getWishlist();
    let added = false;
    if (list.includes(productId)) list = list.filter((id) => id !== productId);
    else { list.push(productId); added = true; }
    saveWishlist(list);
    document.querySelectorAll(`[data-wishlist-id="${productId}"]`).forEach((btn) => {
      btn.classList.toggle("is-active", added);
      const icon = btn.querySelector("i");
      if (icon) icon.className = added ? "bi bi-heart-fill" : "bi bi-heart";
    });
    if (window.showBunoraToast) window.showBunoraToast(added ? `${prod.name} saved to wishlist.` : `${prod.name} removed from wishlist.`);
    return added;
  }

  function isInWishlist(productId) { return getWishlist().includes(productId); }
  function isInCart(productId) { return getCart().some((i) => i.id === productId); }

  function syncBadges() {
    const cart = getCart();
    const c = cart.reduce((sum, item) => sum + item.qty, 0);
    const w = getWishlist().length;
    document.querySelectorAll(".cart-count-badge").forEach((el) => {
      el.textContent = c;
      el.classList.toggle("is-empty", c === 0);
    });
    document.querySelectorAll(".wishlist-count-badge").forEach((el) => {
      el.textContent = w;
      el.classList.toggle("is-empty", w === 0);
    });
    document.querySelectorAll(".add-cart-btn[data-id]").forEach((btn) => {
      const added = cart.some((i) => i.id === btn.dataset.id);
      btn.classList.toggle("is-added", added);
      btn.innerHTML = added ? '<i class="bi bi-check2"></i> Added' : "+ Add to Cart";
    });
  }

  function renderCartModal() {
    const body = document.getElementById("cartModalBody");
    if (!body) return;
    const { items, subtotal, discount, delivery, grandTotal, promo } = getTotals();

    if (items.length === 0) {
      body.innerHTML = `
        <div class="text-center py-4">
          <i class="bi bi-bag-heart fs-1 mb-2 d-block" style="color:var(--accent-terracotta);"></i>
          <h5 style="font-family:var(--font-display);">Your BUNORA Cart is Empty</h5>
          <p class="small text-muted mb-3">Pick a flame-seared gourmet burger from the menu to get started.</p>
          <a href="#menu" class="about-btn mt-0 text-decoration-none" data-bs-dismiss="modal">Browse Menu ↗</a>
        </div>`;
      return;
    }

    body.innerHTML = `
      <div class="d-grid gap-2 mb-3" style="max-height:260px;overflow-y:auto;">
        ${items
          .map(
            (i) => `
          <div class="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-white border">
            <div class="d-flex align-items-center gap-2">
              <img src="${i.image}" alt="${i.name}" width="54" height="54" style="width:54px;height:54px;border-radius:10px;object-fit:cover;">
              <div>
                <div class="fw-bold small">${i.name}</div>
                <div class="text-muted" style="font-size:12px;">${formatINR(i.price)} each</div>
              </div>
            </div>
            <div class="d-flex align-items-center gap-2">
              <div class="d-inline-flex align-items-center border rounded-pill px-1 bg-light">
                <button type="button" class="btn btn-sm p-1 border-0 modal-qty-btn" data-id="${i.id}" data-delta="-1"><i class="bi bi-dash"></i></button>
                <span class="px-2 small fw-bold">${i.qty}</span>
                <button type="button" class="btn btn-sm p-1 border-0 modal-qty-btn" data-id="${i.id}" data-delta="1"><i class="bi bi-plus"></i></button>
              </div>
              <span class="fw-bold small" style="min-width:60px;text-align:right;color:var(--accent-terracotta);">${formatINR(i.lineTotal)}</span>
              <button type="button" class="btn btn-sm text-danger border-0 modal-rm-btn" data-id="${i.id}" aria-label="Remove"><i class="bi bi-trash"></i></button>
            </div>
          </div>`
          )
          .join("")}
      </div>

      <div class="input-group input-group-sm mb-2">
        <input type="text" id="modalPromoInput" class="form-control bunora-input" placeholder="Promo: BUNORA20 or BOGO3" value="${promo}">
        <button class="btn btn-dark" type="button" id="modalPromoApply">Apply</button>
      </div>
      <div id="modalPromoFeedback" class="small mb-2"></div>

      <div class="p-3 rounded-3 bg-white border mb-3 small">
        <div class="d-flex justify-content-between mb-1"><span class="text-muted">Subtotal</span><span>${formatINR(subtotal)}</span></div>
        ${discount > 0 ? `<div class="d-flex justify-content-between mb-1 text-success"><span>Discount (${promo})</span><span>-${formatINR(discount)}</span></div>` : ""}
        <div class="d-flex justify-content-between mb-1"><span class="text-muted">Delivery</span><span>${delivery === 0 ? "FREE" : formatINR(delivery)}</span></div>
        <hr class="my-2">
        <div class="d-flex justify-content-between fw-bold fs-6"><span>Grand Total</span><span style="color:var(--accent-terracotta);">${formatINR(grandTotal)}</span></div>
      </div>

      <form id="quickCheckoutForm" class="d-grid gap-2">
        <div class="row g-2">
          <div class="col-sm-6"><input type="text" id="qChkName" class="form-control bunora-input py-2" placeholder="Your Name *" required></div>
          <div class="col-sm-6"><input type="tel" id="qChkPhone" class="form-control bunora-input py-2" placeholder="10-digit Phone *" required></div>
          <div class="col-12"><input type="text" id="qChkAddr" class="form-control bunora-input py-2" placeholder="Delivery Address & Pincode *" required></div>
        </div>
        <div id="qChkErr" class="small text-danger d-none"></div>
        <button type="submit" class="about-btn w-100 justify-content-center py-2 mt-1">
          Place Order (${formatINR(grandTotal)}) <i class="bi bi-bag-check-fill"></i>
        </button>
      </form>
    `;

    body.querySelectorAll(".modal-qty-btn").forEach((b) => {
      b.addEventListener("click", () => { updateQuantity(b.dataset.id, Number(b.dataset.delta)); renderCartModal(); });
    });
    body.querySelectorAll(".modal-rm-btn").forEach((b) => {
      b.addEventListener("click", () => { removeFromCart(b.dataset.id); renderCartModal(); });
    });
    const promoBtn = document.getElementById("modalPromoApply");
    const promoInput = document.getElementById("modalPromoInput");
    const promoFb = document.getElementById("modalPromoFeedback");
    if (promoBtn && promoInput) {
      promoBtn.addEventListener("click", () => {
        const res = setPromo(promoInput.value);
        if (res.ok) { renderCartModal(); window.showBunoraToast(res.msg); }
        else if (promoFb) { promoFb.className = "small mb-2 text-danger"; promoFb.textContent = res.msg; }
      });
    }

    const chkForm = document.getElementById("quickCheckoutForm");
    if (chkForm) {
      chkForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("qChkName").value.trim();
        const phone = document.getElementById("qChkPhone").value.trim();
        const addr = document.getElementById("qChkAddr").value.trim();
        const err = document.getElementById("qChkErr");
        if (name.length < 2 || phone.length < 10 || addr.length < 5) {
          err.textContent = "Please fill your name, phone number, and delivery address.";
          err.classList.remove("d-none");
          return;
        }
        const ref = "BNR-" + Math.floor(100000 + Math.random() * 900000);
        clearCart();
        body.innerHTML = `
          <div class="text-center py-4">
            <div class="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
                 style="width:72px;height:72px;background:rgba(25,135,84,0.12);color:#198754;font-size:2rem;">
              <i class="bi bi-check2-circle"></i>
            </div>
            <h4 style="font-family:var(--font-display);">Order Confirmed!</h4>
            <p class="small text-muted mb-2">Thanks, <strong>${name}</strong>! Your BUNORA order <strong>${ref}</strong> is now on the grill.</p>
            <button type="button" class="about-btn mt-2" data-bs-dismiss="modal">Done</button>
          </div>`;
      });
    }
  }

  window.BunoraCart = {
    getCart, addToCart, removeFromCart, updateQuantity, clearCart,
    getCartCount, getDetailedCart, getTotals, setPromo, getPromo,
    toggleWishlist, getWishlist, isInWishlist, isInCart, syncBadges, renderCartModal
  };

  document.addEventListener("DOMContentLoaded", () => {
    syncBadges();
    const cartModal = document.getElementById("bunoraCartModal");
    if (cartModal) cartModal.addEventListener("show.bs.modal", renderCartModal);
  });
})();
