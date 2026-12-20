(() => {
    const ALGO_ORDER = [
        "vigenere",
        "otp",
        "hill",
        "rsa",
        "aes",
        "railfence",
        "jefferson",
        "playfair",
        "caesar",
        "sha2"
    ];

    const state = {
        algo: "vigenere",
        mode: "encrypt",
        rsaPublic: "",
        rsaPrivate: "",
        runId: 0,
        timer: null
    };

    const el = {
        viewWelcome: document.getElementById("viewWelcome"),
        viewDirectory: document.getElementById("viewDirectory"),
        viewStudio: document.getElementById("viewStudio"),
        goToAlgosBtn: document.getElementById("goToAlgosBtn"),
        backToOverviewBtn: document.getElementById("backToOverviewBtn"),
        changeAlgoBtn: document.getElementById("changeAlgoBtn"),
        algoGrid: document.getElementById("algoGrid"),
        studioTitle: document.getElementById("studioTitle"),
        studioBadge: document.getElementById("studioBadge"),
        modeSwitchWrap: document.getElementById("modeSwitchWrap"),
        modeEncryptBtn: document.getElementById("modeEncryptBtn"),
        modeDecryptBtn: document.getElementById("modeDecryptBtn"),
        extraKeyBtns: document.getElementById("extraKeyBtns"),
        loadExampleBtn: document.getElementById("loadExampleBtn"),
        keyLabel: document.getElementById("keyLabel"),
        keyInput: document.getElementById("keyInput"),
        keyHint: document.getElementById("keyHint"),
        rsaDrawer: document.getElementById("rsaDrawer"),
        rsaPubField: document.getElementById("rsaPubField"),
        rsaPrivField: document.getElementById("rsaPrivField"),
        usePubBtn: document.getElementById("usePubBtn"),
        usePrivBtn: document.getElementById("usePrivBtn"),
        inputLabel: document.getElementById("inputLabel"),
        outputLabel: document.getElementById("outputLabel"),
        plaintextInput: document.getElementById("plaintextInput"),
        ciphertextOutput: document.getElementById("ciphertextOutput"),
        statusBanner: document.getElementById("statusBanner"),
        swapBtn: document.getElementById("swapBtn"),
        copyBtn: document.getElementById("copyBtn"),
        clearBtn: document.getElementById("clearBtn"),
        runBtn: document.getElementById("runBtn")
    };

    function showView(viewName) {
        el.viewWelcome.classList.toggle("hidden", viewName !== "welcome");
        el.viewDirectory.classList.toggle("hidden", viewName !== "directory");
        el.viewStudio.classList.toggle("hidden", viewName !== "studio");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function setStatus(type, msg) {
        if (!msg) {
            el.statusBanner.className = "status-banner hidden";
            el.statusBanner.textContent = "";
            return;
        }
        el.statusBanner.className = `status-banner status-${type}`;
        el.statusBanner.textContent = msg;
    }

    function renderDirectoryCards() {
        el.algoGrid.innerHTML = "";
        ALGO_ORDER.forEach((key) => {
            const item = Samples[key];
            const card = document.createElement("button");
            card.type = "button";
            card.className = "cipher-dir-card";
            card.innerHTML = `
                <div>
                    <div class="card-top-row">
                        <span class="code-chip">${item.code}</span>
                        <span class="spec-pill">${item.badge}</span>
                    </div>
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                </div>
                <div class="card-open-row">
                    <span>Open ${item.shortName} Studio</span>
                    <span>→</span>
                </div>
            `;
            card.addEventListener("click", () => openStudio(key));
            el.algoGrid.appendChild(card);
        });
    }

    function syncModeUI() {
        const supportsDecrypt = Samples[state.algo].supportsDecrypt !== false;
        if (!supportsDecrypt) state.mode = "encrypt";

        el.modeSwitchWrap.classList.toggle("hidden", !supportsDecrypt);
        el.modeEncryptBtn.classList.toggle("active", state.mode === "encrypt");
        el.modeDecryptBtn.classList.toggle("active", state.mode === "decrypt");

        if (!supportsDecrypt) {
            el.inputLabel.textContent = "INPUT TEXT";
            el.outputLabel.textContent = "HASH DIGEST OUTPUT";
            el.runBtn.textContent = "Generate Hash";
        } else if (state.mode === "encrypt") {
            el.inputLabel.textContent = "INPUT TEXT";
            el.outputLabel.textContent = "RESULT OUTPUT";
            el.runBtn.textContent = "Run Algorithm";
            if (state.algo === "rsa" && state.rsaPublic) {
                el.keyInput.value = state.rsaPublic;
            }
        } else {
            el.inputLabel.textContent = "CIPHERTEXT INPUT";
            el.outputLabel.textContent = "DECRYPTED OUTPUT";
            el.runBtn.textContent = "Run Algorithm";
            if (state.algo === "rsa" && state.rsaPrivate) {
                el.keyInput.value = state.rsaPrivate;
            }
        }
    }

    function renderExtraKeyButtons() {
        el.extraKeyBtns.innerHTML = "";
        el.rsaDrawer.classList.toggle("hidden", state.algo !== "rsa");

        if (state.algo === "otp") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mini-tag-btn";
            btn.textContent = "Match Length";
            btn.addEventListener("click", () => {
                const len = Math.max(1, new TextEncoder().encode(el.plaintextInput.value || "").length);
                const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
                const rand = window.crypto.getRandomValues(new Uint8Array(len));
                el.keyInput.value = Array.from(rand, b => chars[b % 26]).join("");
                scheduleRun(0);
            });
            el.extraKeyBtns.appendChild(btn);
        }

        if (state.algo === "sha2") {
            ["SHA-256", "SHA-512"].forEach((variant) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "mini-tag-btn";
                btn.textContent = variant;
                btn.addEventListener("click", () => {
                    el.keyInput.value = variant;
                    scheduleRun(0);
                });
                el.extraKeyBtns.appendChild(btn);
            });
        }

        if (state.algo === "rsa") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mini-tag-btn";
            btn.textContent = "Generate Keys";
            btn.addEventListener("click", async () => {
                try {
                    setStatus("success", "Generating 2048-bit RSA keys...");
                    const pair = await Ciphers.generateRsaKeys();
                    state.rsaPublic = pair.publicKeyStr;
                    state.rsaPrivate = pair.privateKeyStr;
                    el.rsaPubField.value = pair.publicKeyStr;
                    el.rsaPrivField.value = pair.privateKeyStr;
                    el.keyInput.value = state.mode === "encrypt" ? pair.publicKeyStr : pair.privateKeyStr;
                    setStatus("success", "RSA keys ready.");
                    scheduleRun(0);
                } catch (err) {
                    setStatus("error", err.message || "RSA generation failed.");
                }
            });
            el.extraKeyBtns.appendChild(btn);
        }
    }

    function openStudio(algoKey) {
        state.algo = algoKey;
        state.mode = "encrypt";
        const meta = Samples[algoKey];

        el.studioTitle.textContent = meta.name;
        el.studioBadge.textContent = meta.badge;
        el.keyLabel.textContent = meta.keyLabel;
        el.keyInput.placeholder = meta.keyPlaceholder;
        el.keyHint.textContent = meta.keyHint;
        el.keyInput.value = algoKey === "rsa" ? state.rsaPublic : "";
        el.plaintextInput.value = "";
        el.ciphertextOutput.value = "";
        setStatus("", "");

        syncModeUI();
        renderExtraKeyButtons();
        showView("studio");
    }

    async function runAlgorithm() {
        const currentId = ++state.runId;
        const text = el.plaintextInput.value || "";
        const key = el.keyInput.value || "";
        const isDecrypt = state.mode === "decrypt";

        if (!text.trim()) {
            el.ciphertextOutput.value = "";
            setStatus("", "");
            return;
        }

        try {
            let result = "";
            switch (state.algo) {
                case "vigenere":
                    result = Ciphers.vigenereProcess(text, key, isDecrypt);
                    break;
                case "otp":
                    result = isDecrypt ? Ciphers.otpDecrypt(text, key) : Ciphers.otpEncrypt(text, key);
                    break;
                case "hill":
                    result = Ciphers.hillProcess(text, key, isDecrypt);
                    break;
                case "rsa":
                    if (!key.trim()) throw new Error("Click 'Generate Keys' or paste an RSA JWK key first.");
                    result = isDecrypt ? await Ciphers.rsaDecrypt(text, key) : await Ciphers.rsaEncrypt(text, key);
                    break;
                case "aes":
                    result = isDecrypt ? await Ciphers.aesDecrypt(text, key) : await Ciphers.aesEncrypt(text, key);
                    break;
                case "railfence":
                    result = isDecrypt ? Ciphers.railFenceDecrypt(text, key) : Ciphers.railFenceEncrypt(text, key);
                    break;
                case "jefferson":
                    result = Ciphers.jeffersonProcess(text, key, isDecrypt);
                    break;
                case "playfair":
                    result = Ciphers.playfairProcess(text, key, isDecrypt);
                    break;
                case "caesar":
                    if (key.trim() === "" || !Number.isFinite(Number(key))) {
                        throw new Error("Caesar shift must be a valid integer.");
                    }
                    result = isDecrypt ? Ciphers.caesarDecrypt(text, key) : Ciphers.caesarEncrypt(text, key);
                    break;
                case "sha2":
                    result = await Ciphers.sha2Hash(text, key || "SHA-256");
                    break;
            }

            if (currentId !== state.runId) return;
            el.ciphertextOutput.value = result;
            setStatus("success", state.algo === "sha2" ? "Hash digest generated." : `${Samples[state.algo].shortName} ${state.mode} completed.`);
        } catch (err) {
            if (currentId !== state.runId) return;
            el.ciphertextOutput.value = "";
            setStatus("error", err.message || "Invalid input or key.");
        }
    }

    function scheduleRun(delay = 140) {
        clearTimeout(state.timer);
        if (delay === 0) runAlgorithm();
        else state.timer = setTimeout(runAlgorithm, delay);
    }

    el.goToAlgosBtn.addEventListener("click", () => showView("directory"));
    el.backToOverviewBtn.addEventListener("click", () => showView("welcome"));
    el.changeAlgoBtn.addEventListener("click", () => showView("directory"));

    el.modeEncryptBtn.addEventListener("click", () => {
        state.mode = "encrypt";
        syncModeUI();
        scheduleRun(0);
    });

    el.modeDecryptBtn.addEventListener("click", () => {
        if (Samples[state.algo].supportsDecrypt === false) return;
        state.mode = "decrypt";
        syncModeUI();
        scheduleRun(0);
    });

    const delayMs = () => (state.algo === "aes" || state.algo === "rsa" ? 240 : 60);
    el.plaintextInput.addEventListener("input", () => scheduleRun(delayMs()));
    el.keyInput.addEventListener("input", () => scheduleRun(delayMs()));
    el.runBtn.addEventListener("click", () => scheduleRun(0));

    el.loadExampleBtn.addEventListener("click", async () => {
        const sample = Samples[state.algo];
        state.mode = "encrypt";
        syncModeUI();
        el.plaintextInput.value = sample.example.text;

        if (state.algo === "rsa") {
            if (!state.rsaPublic) {
                const pair = await Ciphers.generateRsaKeys();
                state.rsaPublic = pair.publicKeyStr;
                state.rsaPrivate = pair.privateKeyStr;
                el.rsaPubField.value = pair.publicKeyStr;
                el.rsaPrivField.value = pair.privateKeyStr;
            }
            el.keyInput.value = state.rsaPublic;
        } else {
            el.keyInput.value = sample.example.key;
        }
        scheduleRun(0);
    });

    el.usePubBtn.addEventListener("click", () => {
        if (!state.rsaPublic) return;
        state.mode = "encrypt";
        el.keyInput.value = state.rsaPublic;
        syncModeUI();
        scheduleRun(0);
    });

    el.usePrivBtn.addEventListener("click", () => {
        if (!state.rsaPrivate) return;
        state.mode = "decrypt";
        el.keyInput.value = state.rsaPrivate;
        syncModeUI();
        scheduleRun(0);
    });

    el.swapBtn.addEventListener("click", () => {
        if (!el.ciphertextOutput.value || Samples[state.algo].supportsDecrypt === false) return;
        el.plaintextInput.value = el.ciphertextOutput.value;
        state.mode = state.mode === "encrypt" ? "decrypt" : "encrypt";
        syncModeUI();
        scheduleRun(0);
    });

    el.copyBtn.addEventListener("click", async () => {
        if (!el.ciphertextOutput.value) return;
        try {
            await navigator.clipboard.writeText(el.ciphertextOutput.value);
            setStatus("success", "Copied to clipboard.");
        } catch {
            el.ciphertextOutput.select();
            document.execCommand("copy");
            setStatus("success", "Copied.");
        }
    });

    el.clearBtn.addEventListener("click", () => {
        el.plaintextInput.value = "";
        el.keyInput.value = "";
        el.ciphertextOutput.value = "";
        setStatus("", "");
    });

    renderDirectoryCards();
    showView("welcome");
})()