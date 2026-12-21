/**
 * BUNORA — Single-Page Hero Slider, Swapping Ingredients, Assembly Lab & Modals
 */
(function () {
  function ensureToastContainer() {
    let box = document.getElementById("bunoraToastContainer");
    if (!box) {
      box = document.createElement("div");
      box.id = "bunoraToastContainer";
      box.className = "bunora-toast-container";
      document.body.appendChild(box);
    }
    return box;
  }

  window.showBunoraToast = function (message, icon = "bi-check-circle-fill") {
    const box = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = "bunora-toast";
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${message}</span>`;
    box.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  };

  function initPreloader() {
    const loader = document.getElementById("bunoraLoader");
    if (!loader) return;
    const bar = document.getElementById("loaderBarFill");
    const pct = document.getElementById("loaderPct");
    let progress = 0;

    const timer = setInterval(() => {
      progress += Math.floor(Math.random() * 25) + 18;
      if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        if (bar) bar.style.width = "100%";
        if (pct) pct.textContent = "100%";
        setTimeout(() => loader.classList.add("leaving"), 200);
      } else {
        if (bar) bar.style.width = progress + "%";
        if (pct) pct.textContent = progress + "%";
      }
    }, 75);
  }

  function initMobileNav() {
    const btn = document.getElementById("mobileMenuBtn");
    const links = document.getElementById("navLinksCustom");
    if (!btn || !links) return;
    btn.addEventListener("click", () => links.classList.toggle("is-open"));
    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => links.classList.remove("is-open"));
    });
  }

  function openProductDetailModal(productId) {
    const prod = (window.BUNORA_PRODUCTS || []).find((p) => p.id === productId);
    const body = document.getElementById("productDetailModalBody");
    const modalEl = document.getElementById("bunoraProductModal");
    if (!prod || !body || !modalEl || !window.bootstrap) return;

    let qty = 1;
    body.innerHTML = `
      <div class="row g-4 align-items-center">
        <div class="col-md-5">
          <img src="${prod.image}" alt="${prod.name}" class="w-100 rounded-4" style="aspect-ratio:1/1;object-fit:cover;">
        </div>
        <div class="col-md-7">
          <div class="about-eyebrow mb-1">${prod.category} · ${prod.tagline}</div>
          <h3 class="mb-2" style="font-family:var(--font-display);font-weight:700;">${prod.name}</h3>
          <div class="d-flex align-items-center gap-3 small text-muted mb-2">
            <span><i class="bi bi-star-fill text-warning"></i> ${prod.rating} (${prod.reviews})</span>
            <span>•</span>
            <span>${prod.calories}</span>
            <span>•</span>
            <span>${prod.prepTime}</span>
          </div>
          <div class="fs-4 fw-bold mb-2" style="color:var(--accent-terracotta);font-family:var(--font-display);">
            ${formatINR(prod.price)} <span class="fs-6 text-muted text-decoration-line-through fw-normal">${formatINR(prod.originalPrice)}</span>
          </div>
          <p class="small text-muted mb-3">${prod.fullDesc}</p>
          <div class="fw-bold small text-uppercase mb-2" style="letter-spacing:1px;">Ingredients</div>
          <ul class="list-unstyled row g-1 mb-3 small">
            ${prod.ingredients.map((ing) => `<li class="col-6"><i class="bi bi-check-circle-fill me-1" style="color:var(--accent-terracotta);"></i>${ing}</li>`).join("")}
          </ul>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <div class="d-inline-flex align-items-center border rounded-pill px-2 py-1 bg-white">
              <button type="button" id="modalProdMinus" class="btn btn-sm border-0"><i class="bi bi-dash"></i></button>
              <span id="modalProdQty" class="px-2 fw-bold">1</span>
              <button type="button" id="modalProdPlus" class="btn btn-sm border-0"><i class="bi bi-plus"></i></button>
            </div>
            <button type="button" id="modalProdAdd" class="about-btn mt-0 py-2 px-3">Add to Cart</button>
            <button type="button" id="modalProdBuy" class="btn-order-pill py-2 px-3">Buy Now ↗</button>
          </div>
        </div>
      </div>
    `;

    const qtySpan = document.getElementById("modalProdQty");
    const modalAddBtn = document.getElementById("modalProdAdd");
    if (window.BunoraCart && window.BunoraCart.isInCart(prod.id)) {
      modalAddBtn.innerHTML = '<i class="bi bi-check2"></i> Added';
    }
    document.getElementById("modalProdMinus").addEventListener("click", () => { if (qty > 1) { qty--; qtySpan.textContent = qty; } });
    document.getElementById("modalProdPlus").addEventListener("click", () => { qty++; qtySpan.textContent = qty; });
    modalAddBtn.addEventListener("click", () => {
      window.BunoraCart.addToCart(prod.id, qty);
      modalAddBtn.innerHTML = '<i class="bi bi-check2"></i> Added';
    });
    document.getElementById("modalProdBuy").addEventListener("click", () => {
      window.BunoraCart.addToCart(prod.id, qty);
      window.bootstrap.Modal.getInstance(modalEl).hide();
      const cartEl = document.getElementById("bunoraCartModal");
      if (cartEl) new window.bootstrap.Modal(cartEl).show();
    });

    new window.bootstrap.Modal(modalEl).show();
  }

  function initSearchAndWishlistModals() {
    const searchInput = document.getElementById("globalSearchInput");
    const searchResults = document.getElementById("globalSearchResults");
    const renderSearch = (q = "") => {
      if (!searchResults || !window.BUNORA_PRODUCTS) return;
      const term = q.trim().toLowerCase();
      const matches = window.BUNORA_PRODUCTS.filter(
        (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term) || p.shortDesc.toLowerCase().includes(term)
      );
      if (matches.length === 0) {
        searchResults.innerHTML = `<p class="text-muted text-center py-4 mb-0">No burgers match "${q}".</p>`;
        return;
      }
      searchResults.innerHTML = matches
        .map(
          (p) => `
          <div class="search-result-row">
            <img src="${p.image}" alt="${p.name}">
            <div class="flex-grow-1">
              <div class="fw-bold" style="font-family:var(--font-display);">${p.name}</div>
              <div class="small text-muted">${p.category} · <span class="text-danger fw-semibold">${formatINR(p.price)}</span></div>
            </div>
            <button class="menu-add-btn quick-search-add" data-id="${p.id}">+ Add</button>
            <button class="btn btn-sm btn-outline-secondary rounded-pill px-3 quick-search-view" data-id="${p.id}">Details</button>
          </div>`
        )
        .join("");

      searchResults.querySelectorAll(".quick-search-add").forEach((b) => {
        b.addEventListener("click", () => window.BunoraCart.addToCart(b.dataset.id, 1));
      });
      searchResults.querySelectorAll(".quick-search-view").forEach((b) => {
        b.addEventListener("click", () => {
          const sm = window.bootstrap.Modal.getInstance(document.getElementById("bunoraSearchModal"));
          if (sm) sm.hide();
          openProductDetailModal(b.dataset.id);
        });
      });
    };

    const searchModalEl = document.getElementById("bunoraSearchModal");
    if (searchModalEl) {
      searchModalEl.addEventListener("shown.bs.modal", () => {
        renderSearch(searchInput ? searchInput.value : "");
        if (searchInput) searchInput.focus();
      });
    }
    if (searchInput) searchInput.addEventListener("input", (e) => renderSearch(e.target.value));

    const wishModalEl = document.getElementById("bunoraWishlistModal");
    if (wishModalEl) {
      wishModalEl.addEventListener("show.bs.modal", () => {
        const body = document.getElementById("globalWishlistBody");
        if (!body || !window.BunoraCart || !window.BUNORA_PRODUCTS) return;
        const ids = window.BunoraCart.getWishlist();
        const items = window.BUNORA_PRODUCTS.filter((p) => ids.includes(p.id));
        if (items.length === 0) {
          body.innerHTML = `<div class="text-center py-4"><i class="bi bi-heart text-muted fs-1 d-block mb-2"></i><p class="text-muted mb-0">No saved burgers yet. Tap the heart icon on any burger!</p></div>`;
          return;
        }
        body.innerHTML = items
          .map(
            (p) => `
          <div class="search-result-row">
            <img src="${p.image}" alt="${p.name}">
            <div class="flex-grow-1">
              <div class="fw-bold" style="font-family:var(--font-display);">${p.name}</div>
              <span class="small fw-semibold" style="color:var(--accent-terracotta);">${formatINR(p.price)}</span>
            </div>
            <button class="menu-add-btn wish-add-cart" data-id="${p.id}">+ Add</button>
            <button class="btn btn-sm btn-outline-danger rounded-circle wish-remove" data-id="${p.id}" aria-label="Remove"><i class="bi bi-x"></i></button>
          </div>`
          )
          .join("");
        body.querySelectorAll(".wish-add-cart").forEach((b) => {
          b.addEventListener("click", () => window.BunoraCart.addToCart(b.dataset.id, 1));
        });
        body.querySelectorAll(".wish-remove").forEach((b) => {
          b.addEventListener("click", () => {
            window.BunoraCart.toggleWishlist(b.dataset.id);
            wishModalEl.dispatchEvent(new Event("show.bs.modal"));
          });
        });
      });
    }
  }

  /* ---------- Hero Carousel (Only Title + Buttons on Top + Swapping Ingredients!) ---------- */
  function initHero() {
    const pageShell = document.getElementById("bunoraPage");
    const heroSection = document.getElementById("home");
    if (!pageShell || !heroSection || !window.BUNORA_HERO_SLIDES) return;

    const slides = window.BUNORA_HERO_SLIDES;
    let current = 0;

    const eyebrowEl = document.getElementById("heroEyebrow");
    const titleEl = document.getElementById("heroTitle");
    const frameEl = document.getElementById("burgerPhotoFrame");
    const imgEl = document.getElementById("heroBurgerImg");
    const leftIngImg = document.getElementById("heroLeftIngredientImg");
    const rightIngImg = document.getElementById("heroRightIngredientImg");
    const leftWrap = document.getElementById("heroLeftIngredientWrap");
    const rightWrap = document.getElementById("heroRightIngredientWrap");
    const orbitTextPath = document.getElementById("heroOrbitTextPath");
    const counterEl = document.getElementById("heroSlideCounter");
    const dotsWrap = document.getElementById("heroDots");
    const heroContent = document.getElementById("heroContent");
    const burgerPhoto = document.getElementById("burgerPhoto");
    const heroAssemblyStage = document.getElementById("heroAssemblyStage");
    const heroSliceStage = document.getElementById("heroSliceStage");
    const heroDropOrder = ["bottom-bun", "patty", "cheese", "lettuce", "tomato", "top-bun"];
    let heroDropTimers = [];

    function playHeroLayerDrop() {
      heroDropTimers.forEach((t) => clearTimeout(t));
      heroDropTimers = [];
      if (!heroAssemblyStage) return;

      const hLayers = heroAssemblyStage.querySelectorAll(".hero-layer");
      hLayers.forEach((l) => {
        l.classList.add("no-anim");
        l.classList.remove("is-dropped");
      });
      void heroAssemblyStage.offsetWidth;
      hLayers.forEach((l) => l.classList.remove("no-anim"));

      heroDropOrder.forEach((name, index) => {
        const t = setTimeout(() => {
          const el = heroAssemblyStage.querySelector(`.hero-layer[data-layer="${name}"]`);
          if (el) el.classList.add("is-dropped");
        }, 100 + index * 220);
        heroDropTimers.push(t);
      });
    }

    function playHeroSliceDrop(imageSrc, altText) {
      heroDropTimers.forEach((t) => clearTimeout(t));
      heroDropTimers = [];
      if (!heroSliceStage) return;

      const slices = heroSliceStage.querySelectorAll(".hero-slice");
      slices.forEach((s) => {
        const im = s.querySelector("img");
        if (im) {
          im.src = imageSrc;
          im.alt = altText || "BUNORA Burger";
        }
        s.classList.add("no-anim");
        s.classList.remove("is-dropped");
      });
      void heroSliceStage.offsetWidth;
      slices.forEach((s) => s.classList.remove("no-anim"));

      for (let i = 1; i <= 6; i++) {
        const t = setTimeout(() => {
          const el = heroSliceStage.querySelector(`.hero-slice[data-slice="${i}"]`);
          if (el) el.classList.add("is-dropped");
        }, 90 + (i - 1) * 210);
        heroDropTimers.push(t);
      }
    }

    function applySlide(idx) {
      current = (idx + slides.length) % slides.length;
      const s = slides[current];

      pageShell.style.setProperty("--bg-hero", s.bg);
      pageShell.style.background = s.bg;
      pageShell.style.setProperty("--accent-gold-soft", s.accent);

      if (eyebrowEl) eyebrowEl.textContent = s.eyebrow;
      if (titleEl) titleEl.textContent = s.title;
      if (orbitTextPath) orbitTextPath.textContent = s.orbitText;
      if (counterEl) counterEl.textContent = `0${current + 1} — 0${slides.length} / BURGER COLLECTION`;

      if (heroContent) {
        heroContent.classList.remove("hero-text-swap");
        void heroContent.offsetWidth;
        heroContent.classList.add("hero-text-swap");
      }

      if (frameEl) {
        if (current === 0) {
          frameEl.classList.add("is-layer-hero", "is-cutout");
          frameEl.classList.remove("is-slice-hero");
          playHeroLayerDrop();
        } else {
          heroDropTimers.forEach((t) => clearTimeout(t));
          heroDropTimers = [];
          frameEl.classList.remove("is-layer-hero", "is-slice-hero", "is-cutout");
          if (imgEl) {
            imgEl.src = s.heroImage;
            imgEl.alt = s.title;
            frameEl.classList.remove("hero-photo-swap");
            void frameEl.offsetWidth;
            frameEl.classList.add("hero-photo-swap");
          }
        }
      }

      // Swap left & right floating ingredients dynamically on every slide change!
      if (leftIngImg && leftWrap && s.leftIngredient) {
        leftIngImg.src = s.leftIngredient;
        leftIngImg.alt = s.leftAlt || "Burger Ingredient";
        leftWrap.classList.remove("hero-photo-swap");
        void leftWrap.offsetWidth;
        leftWrap.classList.add("hero-photo-swap");
      }
      if (rightIngImg && rightWrap && s.rightIngredient) {
        rightIngImg.src = s.rightIngredient;
        rightIngImg.alt = s.rightAlt || "Burger Ingredient";
        rightWrap.classList.remove("hero-photo-swap");
        void rightWrap.offsetWidth;
        rightWrap.classList.add("hero-photo-swap");
      }

      if (dotsWrap) {
        dotsWrap.querySelectorAll(".slide-dot").forEach((dot, i) => {
          dot.classList.toggle("active", i === current);
        });
      }
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = slides
        .map((_, i) => `<button class="slide-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`)
        .join("");
      dotsWrap.querySelectorAll(".slide-dot").forEach((dot) => {
        dot.addEventListener("click", () => { applySlide(Number(dot.dataset.slide)); resetAuto(); });
      });
    }

    const prevBtn = document.getElementById("heroPrevBtn");
    const nextBtn = document.getElementById("heroNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => { applySlide(current - 1); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { applySlide(current + 1); resetAuto(); });

    // Kick off sequential layer-drop on initial Slide 1 load after preloader clears
    setTimeout(() => playHeroLayerDrop(0), 650);

    let autoTimer = setInterval(() => applySlide(current + 1), 6500);
    function resetAuto() { clearInterval(autoTimer); autoTimer = setInterval(() => applySlide(current + 1), 6500); }

    // 3D Mouse Tilt & Ingredient Parallax
    const floatEls = heroSection.querySelectorAll(".ingredient-decoration, .float-sesame");
    heroSection.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 992) return;
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (burgerPhoto) {
        burgerPhoto.style.transform = `rotateX(${-ny * 10}deg) rotateY(${nx * 14}deg) translate3d(${nx * 14}px, ${ny * 10}px, 0)`;
      }
      floatEls.forEach((el, i) => {
        const depth = ((i % 3) + 1) * 8;
        el.style.transform = `translate3d(${-nx * depth}px, ${-ny * depth}px, 0)`;
      });
    });
    heroSection.addEventListener("mouseleave", () => {
      if (burgerPhoto) burgerPhoto.style.transform = "";
      floatEls.forEach((el) => { el.style.transform = ""; });
    });
  }

  /* ---------- Burger Assembly Animation (Sequential Bottom-to-Top Drop) ---------- */
  function initBurgerAssembly() {
    const stage = document.getElementById("assemblyStageCard");
    if (!stage) return;

    const toggleBtn = document.getElementById("assemblyToggleBtn");
    const replayBtn = document.getElementById("assemblyReplayBtn");
    const stepItems = document.querySelectorAll(".assembly-step-item");
    const layers = stage.querySelectorAll(".assembly-layer");
    const dropOrder = ["bottom-bun", "patty", "cheese", "lettuce", "tomato", "top-bun"];
    let dropTimers = [];
    let hasPlayedOnce = false;

    function clearDropTimers() {
      dropTimers.forEach((t) => clearTimeout(t));
      dropTimers = [];
    }

    function runSequentialDrop() {
      clearDropTimers();
      stage.classList.remove("is-exploded");
      if (toggleBtn) toggleBtn.innerHTML = '<i class="bi bi-arrows-expand"></i> Explode Layers';

      // Snap cleanly to pre-drop state without animating backward
      layers.forEach((l) => {
        l.classList.add("no-anim");
        l.classList.remove("is-dropped");
      });
      void stage.offsetWidth;
      layers.forEach((l) => l.classList.remove("no-anim"));
      stepItems.forEach((s) => s.classList.remove("active"));

      // Drop layers one by one from base upward
      dropOrder.forEach((layerName, index) => {
        const timer = setTimeout(() => {
          const layerEl = stage.querySelector(`.assembly-layer[data-layer="${layerName}"]`);
          const chipEl = document.querySelector(`.assembly-step-item[data-layer="${layerName}"]`);
          if (layerEl) layerEl.classList.add("is-dropped");
          stepItems.forEach((s) => s.classList.remove("active"));
          if (chipEl) chipEl.classList.add("active");

          if (index === dropOrder.length - 1) {
            const clearHighlight = setTimeout(() => {
              stepItems.forEach((s) => s.classList.remove("active"));
            }, 650);
            dropTimers.push(clearHighlight);
          }
        }, index * 270);
        dropTimers.push(timer);
      });
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayedOnce) {
            hasPlayedOnce = true;
            runSequentialDrop();
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(stage);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        clearDropTimers();
        layers.forEach((l) => l.classList.add("is-dropped"));
        const exploded = stage.classList.toggle("is-exploded");
        toggleBtn.innerHTML = exploded ? '<i class="bi bi-layers-half"></i> Assemble Burger' : '<i class="bi bi-arrows-expand"></i> Explode Layers';
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        hasPlayedOnce = true;
        runSequentialDrop();
      });
    }

    stepItems.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        const target = item.dataset.layer;
        stepItems.forEach((s) => s.classList.remove("active"));
        item.classList.add("active");
        layers.forEach((l) => {
          l.classList.add("is-dropped");
          l.style.filter = l.dataset.layer === target ? "brightness(1.15) scale(1.04)" : "brightness(0.84)";
        });
      });
      item.addEventListener("mouseleave", () => {
        layers.forEach((l) => { l.style.filter = ""; });
      });
    });
  }

  /* ---------- Scroll Reveals ---------- */
  function initScrollReveals() {
    const els = document.querySelectorAll(".reveal-item");
    if (!els.length) return;
    const checkVisible = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < vh + 140) el.classList.add("is-visible");
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
        });
      },
      { threshold: 0.01, rootMargin: "150px 0px" }
    );
    els.forEach((el) => io.observe(el));
    window.addEventListener("scroll", checkVisible, { passive: true });
    checkVisible();
  }

  /* ---------- Menu Grid with Category Filter Pills ---------- */
  function renderMenuCard(product) {
    const wished = window.BunoraCart ? window.BunoraCart.isInWishlist(product.id) : false;
    const inCart = window.BunoraCart ? window.BunoraCart.isInCart(product.id) : false;
    return `
      <article class="menu-card reveal-item is-visible">
        <div class="menu-card-img-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy" class="card-open-detail" data-id="${product.id}" style="cursor:pointer;">
          <span class="menu-card-badge">${product.badge}</span>
          <button class="wishlist-toggle-btn ${wished ? "is-active" : ""}" data-wishlist-id="${product.id}" aria-label="Save ${product.name} to wishlist">
            <i class="bi ${wished ? "bi-heart-fill" : "bi-heart"}"></i>
          </button>
        </div>
        <div class="menu-card-header">
          <h3><a href="#menu" class="card-open-detail" data-id="${product.id}">${product.name}</a></h3>
          <span class="menu-card-price">${formatINR(product.price)}</span>
        </div>
        <p>${product.shortDesc}</p>
        <div class="menu-card-footer">
          <span class="menu-card-rating"><i class="bi bi-star-fill"></i> ${product.rating}</span>
          <div class="menu-card-actions">
            <button type="button" class="btn btn-link p-0 menu-details-link card-open-detail text-decoration-none" data-id="${product.id}">Details</button>
            <button type="button" class="menu-add-btn add-cart-btn ${inCart ? "is-added" : ""}" data-id="${product.id}">${inCart ? '<i class="bi bi-check2"></i> Added' : "+ Add to Cart"}</button>
          </div>
        </div>
      </article>
    `;
  }

  function initMenuGrid() {
    const grid = document.getElementById("homeMenuGrid");
    if (!grid || !window.BUNORA_PRODUCTS) return;

    const filterBtns = document.querySelectorAll("[data-filter-cat]");
    let activeCat = "All";

    function draw() {
      const list = activeCat === "All"
        ? window.BUNORA_PRODUCTS
        : window.BUNORA_PRODUCTS.filter((p) => p.category === activeCat);
      grid.innerHTML = list.map(renderMenuCard).join("");
      grid.querySelectorAll(".add-cart-btn").forEach((b) => {
        b.addEventListener("click", () => window.BunoraCart.addToCart(b.dataset.id, 1));
      });
      grid.querySelectorAll(".wishlist-toggle-btn").forEach((b) => {
        b.addEventListener("click", () => window.BunoraCart.toggleWishlist(b.dataset.wishlistId));
      });
      grid.querySelectorAll(".card-open-detail").forEach((b) => {
        b.addEventListener("click", (e) => {
          e.preventDefault();
          openProductDetailModal(b.dataset.id);
        });
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.filterCat;
        draw();
      });
    });

    draw();
  }

  function initMisc() {
    document.querySelectorAll("[data-copy-promo]").forEach((el) => {
      el.addEventListener("click", () => {
        const code = el.dataset.copyPromo;
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
        if (window.BunoraCart) window.BunoraCart.setPromo(code);
        window.showBunoraToast(`Promo code "${code}" applied!`);
      });
    });

    document.querySelectorAll(".bunora-contact-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        window.showBunoraToast("Message sent! Thank you for contacting BUNORA.");
        form.reset();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initMobileNav();
    initSearchAndWishlistModals();
    initHero();
    initBurgerAssembly();
    initMenuGrid();
    initScrollReveals();
    initMisc();
  });
})();
