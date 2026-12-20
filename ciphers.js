const Ciphers = (() => {
    const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const JEFFERSON_DISKS = [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "EKMFLGDQVZNTOWYHXUSPAIBRCJ",
        "AJDKSIRUXBLHWTMCQGZNPYFVOE",
        "BDFHJLCPRTXVZNYEIWGAKMUSQO",
        "ESOVPZJAYQUIRHXLNFTGKDCMWB",
        "VZBRGITYUPSDNHLXAWMJQOFECK"
    ];

    function mod(n, m) {
        return ((n % m) + m) % m;
    }

    function cleanAlpha(str) {
        return (str || "").toUpperCase().replace(/[^A-Z]/g, "");
    }

    function egcd(a, b) {
        if (b === 0) return { g: a, x: 1, y: 0 };
        const r = egcd(b, a % b);
        return { g: r.g, x: r.y, y: r.x - Math.floor(a / b) * r.y };
    }

    function modInverse(a, m) {
        const { g, x } = egcd(mod(a, m), m);
        if (g !== 1) return null;
        return mod(x, m);
    }

    // 1. CAESAR CIPHER
    function caesarEncrypt(text, shift) {
        const s = mod(Number(shift), 26);
        return text.replace(/[a-zA-Z]/g, (ch) => {
            const base = ch === ch.toUpperCase() ? 65 : 97;
            return String.fromCharCode(base + mod(ch.charCodeAt(0) - base + s, 26));
        });
    }

    function caesarDecrypt(text, shift) {
        return caesarEncrypt(text, -Number(shift));
    }

    // 2. VIGENERE CIPHER
    function vigenereProcess(text, key, decrypt = false) {
        const k = cleanAlpha(key);
        if (!k) throw new Error("Vigenère key must contain letters A-Z.");

        let ki = 0;
        return text.replace(/[a-zA-Z]/g, (ch) => {
            const base = ch === ch.toUpperCase() ? 65 : 97;
            const shift = k.charCodeAt(ki % k.length) - 65;
            ki++;
            const delta = decrypt ? -shift : shift;
            return String.fromCharCode(base + mod(ch.charCodeAt(0) - base + delta, 26));
        });
    }

    // 3. ONE TIME PAD (VERNAM XOR)
    function otpEncrypt(text, key) {
        const enc = new TextEncoder();
        const msgBytes = enc.encode(text);
        const keyBytes = enc.encode(key);

        if (msgBytes.length === 0) throw new Error("Plaintext cannot be empty.");
        if (keyBytes.length !== msgBytes.length) {
            throw new Error("OTP key byte length must equal message byte length.");
        }

        const out = new Uint8Array(msgBytes.length);
        for (let i = 0; i < msgBytes.length; i++) {
            out[i] = msgBytes[i] ^ keyBytes[i];
        }
        return Array.from(out, b => b.toString(16).padStart(2, "0")).join(" ");
    }

    function otpDecrypt(hexCipher, key) {
        const parts = hexCipher.trim().split(/\s+/);
        if (!parts.length || parts.some(p => !/^[0-9a-fA-F]{2}$/.test(p))) {
            throw new Error("Invalid OTP hexadecimal ciphertext.");
        }

        const cipherBytes = new Uint8Array(parts.map(p => parseInt(p, 16)));
        const keyBytes = new TextEncoder().encode(key);

        if (keyBytes.length !== cipherBytes.length) {
            throw new Error("OTP key byte length must match ciphertext.");
        }

        const plainBytes = new Uint8Array(cipherBytes.length);
        for (let i = 0; i < cipherBytes.length; i++) {
            plainBytes[i] = cipherBytes[i] ^ keyBytes[i];
        }
        return new TextDecoder("utf-8", { fatal: true }).decode(plainBytes);
    }

    // 4. PLAYFAIR CIPHER
    function buildPlayfairGrid(key) {
        const cleaned = cleanAlpha(key).replace(/J/g, "I");
        const seen = new Set();
        const chars = [];
        for (const ch of cleaned + ALPHABET.replace(/J/g, "")) {
            if (!seen.has(ch)) {
                seen.add(ch);
                chars.push(ch);
            }
        }
        return chars;
    }

    function preparePlayfairDigraphs(text) {
        const cleaned = cleanAlpha(text).replace(/J/g, "I");
        const pairs = [];
        let i = 0;
        while (i < cleaned.length) {
            const a = cleaned[i];
            const b = cleaned[i + 1];
            if (!b) {
                pairs.push([a, a === "X" ? "Z" : "X"]);
                i++;
            } else if (a === b) {
                pairs.push([a, a === "X" ? "Z" : "X"]);
                i++;
            } else {
                pairs.push([a, b]);
                i += 2;
            }
        }
        return pairs;
    }

    function playfairProcess(text, key, decrypt = false) {
        if (!cleanAlpha(key)) throw new Error("Playfair keyword must contain letters.");
        const grid = buildPlayfairGrid(key);
        const pairs = decrypt
            ? cleanAlpha(text).match(/.{1,2}/g)?.map(p => (p.length === 2 ? [p[0], p[1]] : [p[0], "X"])) || []
            : preparePlayfairDigraphs(text);

        if (!pairs.length) throw new Error("Enter alphabetic text for Playfair.");

        const step = decrypt ? -1 : 1;
        return pairs.map(([a, b]) => {
            const ia = grid.indexOf(a);
            const ib = grid.indexOf(b);
            const ra = Math.floor(ia / 5);
            const ca = ia % 5;
            const rb = Math.floor(ib / 5);
            const cb = ib % 5;

            if (ra === rb) {
                return grid[ra * 5 + mod(ca + step, 5)] + grid[rb * 5 + mod(cb + step, 5)];
            }
            if (ca === cb) {
                return grid[mod(ra + step, 5) * 5 + ca] + grid[mod(rb + step, 5) * 5 + cb];
            }
            return grid[ra * 5 + cb] + grid[rb * 5 + ca];
        }).join(" ");
    }

    // 5. HILL CIPHER
    function parseHillMatrix(keyStr) {
        const nums = keyStr.trim().split(/[\s,]+/).filter(Boolean).map(Number);
        if (nums.length === 4 && nums.every(Number.isInteger)) {
            return [
                [mod(nums[0], 26), mod(nums[1], 26)],
                [mod(nums[2], 26), mod(nums[3], 26)]
            ];
        }
        const letters = cleanAlpha(keyStr);
        if (letters.length >= 4) {
            return [
                [letters.charCodeAt(0) - 65, letters.charCodeAt(1) - 65],
                [letters.charCodeAt(2) - 65, letters.charCodeAt(3) - 65]
            ];
        }
        throw new Error("Hill key must contain 4 integers or 4 letters.");
    }

    function invert2x2(m) {
        const det = mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26);
        const invDet = modInverse(det, 26);
        if (invDet === null) throw new Error("Hill matrix is not invertible modulo 26.");
        return [
            [mod(m[1][1] * invDet, 26), mod(-m[0][1] * invDet, 26)],
            [mod(-m[1][0] * invDet, 26), mod(m[0][0] * invDet, 26)]
        ];
    }

    function hillProcess(text, keyStr, decrypt = false) {
        let mat = parseHillMatrix(keyStr);
        if (decrypt) mat = invert2x2(mat);

        const chars = cleanAlpha(text).split("");
        if (!chars.length) throw new Error("Enter alphabetic text for Hill Cipher.");
        if (chars.length % 2 !== 0) chars.push("X");

        let out = "";
        for (let i = 0; i < chars.length; i += 2) {
            const v0 = chars[i].charCodeAt(0) - 65;
            const v1 = chars[i + 1].charCodeAt(0) - 65;
            const r0 = mod(mat[0][0] * v0 + mat[0][1] * v1, 26);
            const r1 = mod(mat[1][0] * v0 + mat[1][1] * v1, 26);
            out += ALPHABET[r0] + ALPHABET[r1];
        }
        return out;
    }

    // 6. RSA ENCRYPTION
    async function generateRsaKeys() {
        const pair = await window.crypto.subtle.generateKey(
            {
                name: "RSA-OAEP",
                modulusLength: 2048,
                publicExponent: new Uint8Array([1, 0, 1]),
                hash: "SHA-256"
            },
            true,
            ["encrypt", "decrypt"]
        );
        const pubJwk = await window.crypto.subtle.exportKey("jwk", pair.publicKey);
        const privJwk = await window.crypto.subtle.exportKey("jwk", pair.privateKey);
        return {
            publicKeyStr: JSON.stringify(pubJwk),
            privateKeyStr: JSON.stringify(privJwk)
        };
    }

    async function rsaEncrypt(plaintext, publicKeyJson) {
        const jwk = JSON.parse(publicKeyJson);
        const pubKey = await window.crypto.subtle.importKey(
            "jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]
        );
        const enc = new TextEncoder().encode(plaintext);
        const cipherBuf = await window.crypto.subtle.encrypt({ name: "RSA-OAEP" }, pubKey, enc);
        return btoa(String.fromCharCode(...new Uint8Array(cipherBuf)));
    }

    async function rsaDecrypt(base64Cipher, privateKeyJson) {
        const jwk = JSON.parse(privateKeyJson);
        const privKey = await window.crypto.subtle.importKey(
            "jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]
        );
        const raw = Uint8Array.from(atob(base64Cipher.trim()), c => c.charCodeAt(0));
        const plainBuf = await window.crypto.subtle.decrypt({ name: "RSA-OAEP" }, privKey, raw);
        return new TextDecoder().decode(plainBuf);
    }

    // 7. AES ENCRYPTION
    async function deriveAesKey(password, salt) {
        const baseKey = await window.crypto.subtle.importKey(
            "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
        );
        return window.crypto.subtle.deriveKey(
            { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
            baseKey,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt"]
        );
    }

    async function aesEncrypt(plaintext, password) {
        if (!password) throw new Error("AES password cannot be empty.");
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveAesKey(password, salt);
        const enc = new TextEncoder().encode(plaintext);
        const cipherBuf = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc);

        const combined = new Uint8Array(salt.length + iv.length + cipherBuf.byteLength);
        combined.set(salt, 0);
        combined.set(iv, salt.length);
        combined.set(new Uint8Array(cipherBuf), salt.length + iv.length);
        return btoa(String.fromCharCode(...combined));
    }

    async function aesDecrypt(base64Payload, password) {
        if (!password) throw new Error("AES password cannot be empty.");
        const raw = Uint8Array.from(atob(base64Payload.trim()), c => c.charCodeAt(0));
        if (raw.length < 29) throw new Error("Invalid AES payload.");

        const salt = raw.slice(0, 16);
        const iv = raw.slice(16, 28);
        const data = raw.slice(28);
        const key = await deriveAesKey(password, salt);
        const plainBuf = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
        return new TextDecoder().decode(plainBuf);
    }

    // 8. RAIL FENCE CIPHER
    function railFenceEncrypt(text, rails) {
        const numRails = Number(rails);
        if (!Number.isInteger(numRails) || numRails < 2) {
            throw new Error("Rail Fence rails must be an integer >= 2.");
        }
        if (!text || numRails >= text.length) return text;

        const fence = Array.from({ length: numRails }, () => []);
        let rail = 0;
        let dir = 1;

        for (let i = 0; i < text.length; i++) {
            fence[rail].push(text[i]);
            if (rail === 0) dir = 1;
            else if (rail === numRails - 1) dir = -1;
            rail += dir;
        }
        return fence.flat().join("");
    }

    function railFenceDecrypt(cipher, rails) {
        const numRails = Number(rails);
        if (!Number.isInteger(numRails) || numRails < 2) {
            throw new Error("Rail Fence rails must be an integer >= 2.");
        }
        if (!cipher || numRails >= cipher.length) return cipher;

        const pattern = [];
        let rail = 0;
        let dir = 1;
        for (let i = 0; i < cipher.length; i++) {
            pattern.push(rail);
            if (rail === 0) dir = 1;
            else if (rail === numRails - 1) dir = -1;
            rail += dir;
        }

        const counts = Array(numRails).fill(0);
        for (const r of pattern) counts[r]++;

        const slices = [];
        let cursor = 0;
        for (let r = 0; r < numRails; r++) {
            slices[r] = cipher.slice(cursor, cursor + counts[r]).split("");
            cursor += counts[r];
        }

        const pointers = Array(numRails).fill(0);
        let result = "";
        for (const r of pattern) {
            result += slices[r][pointers[r]++];
        }
        return result;
    }

    // 9. JEFFERSON DISK / CYLINDER
    function jeffersonProcess(text, keyStr, decrypt = false) {
        const cleanedText = cleanAlpha(text);
        if (!cleanedText) throw new Error("Enter alphabetic text (A-Z) for Jefferson Disk.");

        const parts = (keyStr || "").split("|").map(s => s.trim());
        const shift = parts[0] !== "" && Number.isFinite(Number(parts[0]))
            ? mod(Number(parts[0]), 26)
            : 3;

        let order = JEFFERSON_DISKS.map((_, i) => i);
        if (parts[1]) {
            const parsed = parts[1].split(/[\s,]+/).filter(Boolean).map(n => Number(n) - 1);
            if (
                parsed.length === JEFFERSON_DISKS.length &&
                parsed.every(idx => Number.isInteger(idx) && idx >= 0 && idx < JEFFERSON_DISKS.length) &&
                new Set(parsed).size === JEFFERSON_DISKS.length
            ) {
                order = parsed;
            } else {
                throw new Error(`Disk order must contain ${JEFFERSON_DISKS.length} unique numbers from 1 to ${JEFFERSON_DISKS.length}.`);
            }
        }

        const offset = decrypt ? -shift : shift;
        let out = "";
        for (let i = 0; i < cleanedText.length; i++) {
            const disk = JEFFERSON_DISKS[order[i % order.length]];
            const pos = disk.indexOf(cleanedText[i]);
            out += disk[mod(pos + offset, disk.length)];
        }
        return out;
    }

    // 10. SHA-2 FAMILY (SHA-256, SHA-512)
    async function sha2Hash(text, variant = "SHA-256") {
        const clean = (variant || "SHA-256").trim().toUpperCase();
        const alg = clean.includes("512") ? "SHA-512" : "SHA-256";
        const data = new TextEncoder().encode(text);
        const digest = await window.crypto.subtle.digest(alg, data);
        return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    }

    return {
        caesarEncrypt,
        caesarDecrypt,
        vigenereProcess,
        otpEncrypt,
        otpDecrypt,
        playfairProcess,
        hillProcess,
        generateRsaKeys,
        rsaEncrypt,
        rsaDecrypt,
        aesEncrypt,
        aesDecrypt,
        railFenceEncrypt,
        railFenceDecrypt,
        jeffersonProcess,
        sha2Hash
    };
})();