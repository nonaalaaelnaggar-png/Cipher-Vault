// كائن يحتوي على كل دوال التشفير وفك التشفير والهجوم
const CipherEngine = {
  // دالة مساعدة لضمان باقي القسمة الموجب دائماً في الجافاسكريبت
  mod(n, m) {
    return ((n % m) + m) % m;
  },

  // 1. CAESAR CIPHER + BRUTE FORCE ATTACK
  caesar(text, shift, mode) {
    if (mode === "attack") {
      // هجوم القوة الغاشمة: تجربة كل الـ 26 مفتاح الممكنة
      let report = "=== BRUTE-FORCE CRYPTANALYSIS REPORT (26 KEYS) ===\n\n";
      for (let k = 0; k < 26; k++) {
        const candidate = this.caesar(text, k, "decrypt");
        report += `[Key = ${String(k).padStart(2, "0")}]  ➔  ${candidate}\n`;
      }
      return report;
    }

    const s = this.mod(mode === "decrypt" ? -shift : shift, 26);
    return text.replace(/[a-zA-Z]/g, (char) => {
      const base = char <= "Z" ? 65 : 97;
      return String.fromCharCode(this.mod(char.charCodeAt(0) - base + s, 26) + base);
    });
  },

  // 2. PLAYFAIR CIPHER (5x5 Matrix)
  generatePlayfairMatrix(keyword) {
    const cleanKey = (keyword || "KEY").toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
    const seen = new Set();
    const matrix = [];

    for (const char of cleanKey + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
      if (!seen.has(char)) {
        seen.add(char);
        matrix.push(char);
      }
    }
    return matrix; // مصفوفة أحادية من 25 حرف (تمثل 5×5)
  },

  playfair(text, keyword, mode) {
    const matrix = this.generatePlayfairMatrix(keyword);
    let cleanText = text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
    if (!cleanText) return "";

    // تجهيز الأزواج (Digraphs) وإضافة X بين الحروف المتكررة أو في النهاية
    let pairs = [];
    if (mode === "encrypt") {
      let i = 0;
      while (i < cleanText.length) {
        let a = cleanText[i];
        let b = cleanText[i + 1];
        if (!b) {
          pairs.push([a, "X"]);
          i += 1;
        } else if (a === b) {
          pairs.push([a, "X"]);
          i += 1;
        } else {
          pairs.push([a, b]);
          i += 2;
        }
      }
    } else {
      if (cleanText.length % 2 !== 0) cleanText += "X";
      for (let i = 0; i < cleanText.length; i += 2) {
        pairs.push([cleanText[i], cleanText[i + 1]]);
      }
    }

    const step = mode === "encrypt" ? 1 : -1;
    let result = "";

    for (const [a, b] of pairs) {
      const idxA = matrix.indexOf(a);
      const idxB = matrix.indexOf(b);
      const r1 = Math.floor(idxA / 5), c1 = idxA % 5;
      const r2 = Math.floor(idxB / 5), c2 = idxB % 5;

      if (r1 === r2) {
        // نفس الصف: إزاحة أفقية
        result += matrix[r1 * 5 + this.mod(c1 + step, 5)];
        result += matrix[r2 * 5 + this.mod(c2 + step, 5)];
      } else if (c1 === c2) {
        // نفس العمود: إزاحة رأسية
        result += matrix[this.mod(r1 + step, 5) * 5 + c1];
        result += matrix[this.mod(r2 + step, 5) * 5 + c2];
      } else {
        // مستطيل: تبديل الأعمدة
        result += matrix[r1 * 5 + c2];
        result += matrix[r2 * 5 + c1];
      }
    }
    return result;
  },

  // 3. VIGENERE CIPHER
  vigenere(text, keyword, mode) {
    const cleanKey = keyword.toUpperCase().replace(/[^A-Z]/g, "");
    if (!cleanKey) throw new Error("Please enter a valid alphabetic keyword.");
    let keyIdx = 0;

    return text.replace(/[a-zA-Z]/g, (char) => {
      const base = char <= "Z" ? 65 : 97;
      const shift = cleanKey.charCodeAt(keyIdx % cleanKey.length) - 65;
      keyIdx++;
      const finalShift = mode === "decrypt" ? -shift : shift;
      return String.fromCharCode(this.mod(char.charCodeAt(0) - base + finalShift, 26) + base);
    });
  },

  // 4. ONE-TIME PAD (Modular 26)
  otp(text, key, mode) {
    const cleanText = text.toUpperCase().replace(/[^A-Z]/g, "");
    const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (cleanKey.length < cleanText.length) {
      throw new Error(`Key length (${cleanKey.length}) must be at least plaintext length (${cleanText.length}).`);
    }
    let res = "";
    for (let i = 0; i < cleanText.length; i++) {
      const p = cleanText.charCodeAt(i) - 65;
      const k = cleanKey.charCodeAt(i) - 65;
      const c = mode === "encrypt" ? this.mod(p + k, 26) : this.mod(p - k, 26);
      res += String.fromCharCode(c + 65);
    }
    return res;
  },

  // 5. HILL CIPHER (2x2 Matrix)
  hill(text, matrix, mode) {
    let [a, b, c, d] = matrix.map(Number);
    let clean = text.toUpperCase().replace(/[^A-Z]/g, "");
    if (clean.length % 2 !== 0) clean += "X";

    const det = this.mod(a * d - b * c, 26);
    // إيجاد المعكوس الضربي للمحدد mod 26
    let detInv = -1;
    for (let x = 1; x < 26; x++) {
      if ((det * x) % 26 === 1) { detInv = x; break; }
    }
    if (detInv === -1) throw new Error("Matrix determinant is not coprime with 26 (Not invertible!).");

    if (mode === "decrypt") {
      [a, b, c, d] = [
        this.mod(d * detInv, 26),
        this.mod(-b * detInv, 26),
        this.mod(-c * detInv, 26),
        this.mod(a * detInv, 26)
      ];
    }

    let result = "";
    for (let i = 0; i < clean.length; i += 2) {
      const x = clean.charCodeAt(i) - 65;
      const y = clean.charCodeAt(i + 1) - 65;
      const c1 = this.mod(a * x + b * y, 26);
      const c2 = this.mod(c * x + d * y, 26);
      result += String.fromCharCode(c1 + 65) + String.fromCharCode(c2 + 65);
    }
    return result;
  },

  // 6. RSA ALGORITHM (BigInt Modular Exponentiation)
  modPow(base, exp, mod) {
    let res = 1n;
    base = base % mod;
    while (exp > 0n) {
      if (exp % 2n === 1n) res = (res * base) % mod;
      exp = exp >> 1n;
      base = (base * base) % mod;
    }
    return res;
  },

  modInverse(e, phi) {
    let [old_r, r] = [e, phi];
    let [old_s, s] = [1n, 0n];
    while (r !== 0n) {
      const q = old_r / r;
      [old_r, r] = [r, old_r - q * r];
      [old_s, s] = [s, old_s - q * s];
    }
    if (old_r !== 1n) throw new Error("e and φ(n) are not coprime.");
    return old_s < 0n ? old_s + phi : old_s;
  },

  rsa(text, p, q, e, mode) {
    const P = BigInt(p), Q = BigInt(q), E = BigInt(e);
    const n = P * Q;
    const phi = (P - 1n) * (Q - 1n);
    const d = this.modInverse(E, phi);

    if (mode === "encrypt") {
      return Array.from(text)
        .map((ch) => this.modPow(BigInt(ch.charCodeAt(0)), E, n).toString())
        .join(" ");
    } else {
      return text.trim().split(/\s+/)
        .map((num) => String.fromCharCode(Number(this.modPow(BigInt(num), d, n))))
        .join("");
    }
  },

  // 7. AES-256 (Using CryptoJS)
  aes(text, passphrase, mode) {
    if (!passphrase) throw new Error("Passphrase is required for AES.");
    if (mode === "encrypt") {
      return CryptoJS.AES.encrypt(text, passphrase).toString();
    } else {
      const bytes = CryptoJS.AES.decrypt(text, passphrase);
      const original = bytes.toString(CryptoJS.enc.Utf8);
      if (!original) throw new Error("Invalid passphrase or corrupted ciphertext.");
      return original;
    }
  }
};