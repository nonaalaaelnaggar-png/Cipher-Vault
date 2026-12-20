// حالة التطبيق الحالية (State Management)
let currentCipher = "caesar";
let currentMode = "encrypt"; // encrypt | decrypt | attack

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initWorkspaceEvents();
  renderPlayfairMatrix();
});

// 1. إدارة الوضع الليلي والنهاري (Dark / Light Mode)
function initTheme() {
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem("ciphervault-theme");
  if (savedTheme === "dark") htmlEl.classList.add("dark");

  document.getElementById("theme-toggle").addEventListener("click", () => {
    htmlEl.classList.toggle("dark");
    const isDark = htmlEl.classList.contains("dark");
    localStorage.setItem("ciphervault-theme", isDark ? "dark" : "light");
  });
}

// 2. التنقل بين الصفحات (SPA View Router)
function switchView(viewName) {
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.add("hidden"));
  document.getElementById(`view-${viewName}`).classList.remove("hidden");

  // تحديث ألوان شريط الخطوات العلوي
  document.querySelectorAll(".step-pill").forEach((pill) => {
    if (pill.dataset.nav === viewName) {
      pill.className = "step-pill px-3 py-1.5 rounded-full transition-all bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm";
    } else {
      pill.className = "step-pill px-3 py-1.5 rounded-full transition-all text-slate-600 dark:text-slate-300 hover:bg-pink-50 dark:hover:bg-slate-800";
    }
  });
}

function initNavigation() {
  document.getElementById("nav-brand").addEventListener("click", () => switchView("welcome"));
  document.getElementById("btn-start").addEventListener("click", () => switchView("select"));
  document.getElementById("btn-back-welcome").addEventListener("click", () => switchView("welcome"));
  document.getElementById("btn-change-cipher").addEventListener("click", () => switchView("select"));

  document.querySelectorAll(".step-pill").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.nav));
  });

  // اختيار خوارزمية من الكروت
  document.querySelectorAll("[data-choose-cipher]").forEach((card) => {
    card.addEventListener("click", () => {
      openCipherWorkspace(card.dataset.chooseCipher);
    });
  });
}

// 3. تهيئة مساحة العمل لكل خوارزمية
function openCipherWorkspace(cipherKey) {
  currentCipher = cipherKey;
  const config = CIPHER_CONFIG[cipherKey];

  document.getElementById("ws-title").textContent = config.title;
  document.getElementById("ws-badge").textContent = config.badge;

  // إظهار لوحة المفاتيح الخاصة بالخوارزمية المختارة فقط
  document.querySelectorAll(".cipher-panel").forEach((p) => p.classList.add("hidden"));
  document.getElementById(`panel-${cipherKey}`).classList.remove("hidden");

  // إظهار زر الهجوم فقط في خوارزمية Caesar
  const attackBtn = document.getElementById("mode-attack");
  if (config.supportsAttack) {
    attackBtn.classList.remove("hidden");
  } else {
    attackBtn.classList.add("hidden");
  }

  setMode("encrypt");
  document.getElementById("input-text").value = "";
  document.getElementById("output-text").value = "";
  document.getElementById("status-msg").textContent = "";
  switchView("workspace");
}

function setMode(mode) {
  currentMode = mode;
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.className = "mode-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-slate-600 dark:text-slate-300";
    if (btn.id === "mode-attack" && !CIPHER_CONFIG[currentCipher].supportsAttack) {
      btn.classList.add("hidden");
    }
  });

  const activeBtn = document.getElementById(`mode-${mode}`);
  activeBtn.className = "mode-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm";

  // تحديث تسميات الحقول
  const inLabel = document.getElementById("input-label");
  const outLabel = document.getElementById("output-label");
  if (mode === "encrypt") {
    inLabel.textContent = "Plaintext Input";
    outLabel.textContent = "Ciphertext Output";
  } else if (mode === "decrypt") {
    inLabel.textContent = "Ciphertext Input";
    outLabel.textContent = "Decrypted Plaintext";
  } else {
    inLabel.textContent = "Intercepted Ciphertext (Target)";
    outLabel.textContent = "Brute-Force Candidates (All 26 Shifts)";
  }
}

// رسم مصفوفة Playfair 5x5 بشكل حي
function renderPlayfairMatrix() {
  const key = document.getElementById("playfair-key").value;
  const matrix = CipherEngine.generatePlayfairMatrix(key);
  const grid = document.getElementById("playfair-matrix-grid");
  grid.innerHTML = matrix
    .map((ch) => `<div class="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">${ch}</div>`)
    .join("");
}

function initWorkspaceEvents() {
  document.getElementById("mode-encrypt").addEventListener("click", () => setMode("encrypt"));
  document.getElementById("mode-decrypt").addEventListener("click", () => setMode("decrypt"));
  document.getElementById("mode-attack").addEventListener("click", () => setMode("attack"));

  document.getElementById("playfair-key").addEventListener("input", renderPlayfairMatrix);

  // توليد مفتاح عشوائي لـ OTP
  document.getElementById("btn-gen-otp").addEventListener("click", () => {
    const len = Math.max(document.getElementById("input-text").value.replace(/[^a-zA-Z]/g, "").length, 8);
    let key = "";
    for (let i = 0; i < len; i++) key += String.fromCharCode(65 + Math.floor(Math.random() * 26));
    document.getElementById("otp-key").value = key;
  });

  // تحميل مثال جاهز
  document.getElementById("btn-load-sample").addEventListener("click", () => {
    const cfg = CIPHER_CONFIG[currentCipher];
    cfg.applySample();
    setMode(cfg.sampleMode);
    document.getElementById("input-text").value = cfg.sampleInput;
    if (currentCipher === "playfair") renderPlayfairMatrix();
    executeOperation();
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    document.getElementById("input-text").value = "";
    document.getElementById("output-text").value = "";
  });

  document.getElementById("btn-copy").addEventListener("click", () => {
    const out = document.getElementById("output-text").value;
    if (out) {
      navigator.clipboard.writeText(out);
      document.getElementById("status-msg").textContent = "✓ Copied to clipboard!";
    }
  });

  document.getElementById("btn-execute").addEventListener("click", executeOperation);
}

// 4. تنفيذ العملية وربط الواجهة بالـ CipherEngine
function executeOperation() {
  const text = document.getElementById("input-text").value;
  const outputEl = document.getElementById("output-text");
  const statusEl = document.getElementById("status-msg");

  if (!text.trim()) {
    statusEl.textContent = "⚠ Please enter some text first.";
    return;
  }

  try {
    let result = "";
    switch (currentCipher) {
      case "caesar":
        const shift = parseInt(document.getElementById("caesar-shift").value, 10) || 0;
        result = CipherEngine.caesar(text, shift, currentMode);
        break;
      case "playfair":
        const pfKey = document.getElementById("playfair-key").value;
        result = CipherEngine.playfair(text, pfKey, currentMode);
        break;
      case "vigenere":
        const vigKey = document.getElementById("vig-key").value;
        result = CipherEngine.vigenere(text, vigKey, currentMode);
        break;
      case "otp":
        const otpKey = document.getElementById("otp-key").value;
        result = CipherEngine.otp(text, otpKey, currentMode);
        break;
      case "hill":
        const matrix = [
          document.getElementById("hill-a").value,
          document.getElementById("hill-b").value,
          document.getElementById("hill-c").value,
          document.getElementById("hill-d").value
        ];
        result = CipherEngine.hill(text, matrix, currentMode);
        break;
      case "rsa":
        const p = document.getElementById("rsa-p").value;
        const q = document.getElementById("rsa-q").value;
        const e = document.getElementById("rsa-e").value;
        result = CipherEngine.rsa(text, p, q, e, currentMode);
        break;
      case "aes":
        const aesKey = document.getElementById("aes-key").value;
        result = CipherEngine.aes(text, aesKey, currentMode);
        break;
    }
    outputEl.value = result;
    statusEl.textContent = `✓ Operation (${currentMode.toUpperCase()}) completed successfully.`;
  } catch (err) {
    outputEl.value = "";
    statusEl.textContent = `✖ Error: ${err.message}`;
  }
}