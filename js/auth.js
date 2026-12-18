/**
 * BUNORA — Simple Lightweight Login Modal (Frontend Demo Only)
 */
(function () {
  const SESSION_KEY = "bunora_simple_user";

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
    catch { return null; }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    updateNavbarAuthUI();
    if (window.showBunoraToast) window.showBunoraToast("Signed out.");
  }

  function updateNavbarAuthUI() {
    const slot = document.getElementById("navAuthSlot");
    const mobileSlot = document.getElementById("mobileAuthSlot");
    const user = getSession();

    const html = user
      ? `
        <span class="badge rounded-pill px-3 py-2" style="background:rgba(255,211,107,0.16);color:var(--accent-gold);border:1px solid rgba(255,211,107,0.3);">
          <i class="bi bi-person-circle me-1"></i> ${(user.name || user.email.split("@")[0]).split(" ")[0]}
        </span>
        <button type="button" class="btn-login-pill bunora-logout-trigger">Logout</button>
      `
      : `<button type="button" class="btn-login-pill" data-bs-toggle="modal" data-bs-target="#bunoraLoginModal">Login</button>`;

    if (slot) slot.innerHTML = html;
    if (mobileSlot) mobileSlot.innerHTML = html;

    document.querySelectorAll(".bunora-logout-trigger").forEach((btn) => {
      btn.addEventListener("click", logout);
    });
  }

  function initSimpleLogin() {
    const form = document.getElementById("simpleLoginForm");
    if (!form) return;

    const toggleBtn = document.getElementById("simplePwdToggle");
    const pwdInput = document.getElementById("simpleLoginPwd");
    if (toggleBtn && pwdInput) {
      toggleBtn.addEventListener("click", () => {
        const show = pwdInput.type === "password";
        pwdInput.type = show ? "text" : "password";
        toggleBtn.querySelector("i").className = show ? "bi bi-eye-slash" : "bi bi-eye";
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("simpleLoginName").value.trim();
      const email = document.getElementById("simpleLoginEmail").value.trim();
      const pwd = pwdInput ? pwdInput.value : "";
      const err = document.getElementById("simpleLoginErr");
      if (!email || !pwd) {
        if (err) {
          err.textContent = "Please enter your email and password.";
          err.classList.remove("d-none");
        }
        return;
      }
      if (err) err.classList.add("d-none");
      setSession({ name: name || email.split("@")[0], email });
      updateNavbarAuthUI();

      const modalEl = document.getElementById("bunoraLoginModal");
      if (modalEl && window.bootstrap) {
        const inst = window.bootstrap.Modal.getInstance(modalEl);
        if (inst) inst.hide();
      }
      if (window.showBunoraToast) window.showBunoraToast(`Welcome to BUNORA, ${name || email.split("@")[0]}!`);
      form.reset();
    });
  }

  window.BunoraAuth = { getSession, logout, updateNavbarAuthUI };

  document.addEventListener("DOMContentLoaded", () => {
    updateNavbarAuthUI();
    initSimpleLogin();
  });
})();
