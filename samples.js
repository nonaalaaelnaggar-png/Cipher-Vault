// بيانات كل خوارزمية وأمثلة جاهزة للاختبار السريع أمام الدكتور
const CIPHER_CONFIG = {
  caesar: {
    title: "Caesar Cipher & Cryptanalysis",
    badge: "SHIFT + ATTACK",
    supportsAttack: true,
    sampleInput: "KHOOR ZRUOG WKLV LV D VHFUHW PHVVDJH",
    sampleMode: "attack",
    applySample() {
      document.getElementById("caesar-shift").value = 3;
    }
  },
  playfair: {
    title: "Playfair Cipher",
    badge: "5×5 DIGRAPH",
    supportsAttack: false,
    sampleInput: "HIDE THE GOLD IN THE TREE STUMP",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("playfair-key").value = "MONARCHY";
    }
  },
  vigenere: {
    title: "Vigenère Cipher",
    badge: "POLYALPHABETIC",
    supportsAttack: false,
    sampleInput: "ATTACKATDAWN",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("vig-key").value = "LEMON";
    }
  },
  otp: {
    title: "One-Time Pad (Vernam)",
    badge: "PERFECT SECRECY",
    supportsAttack: false,
    sampleInput: "HELLO",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("otp-key").value = "XMCKL";
    }
  },
  hill: {
    title: "Hill Cipher (Linear Algebra)",
    badge: "2×2 MATRIX",
    supportsAttack: false,
    sampleInput: "HELP",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("hill-a").value = 3;
      document.getElementById("hill-b").value = 3;
      document.getElementById("hill-c").value = 2;
      document.getElementById("hill-d").value = 5;
    }
  },
  rsa: {
    title: "RSA Public-Key Cryptosystem",
    badge: "ASYMMETRIC",
    supportsAttack: false,
    sampleInput: "HI",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("rsa-p").value = 61;
      document.getElementById("rsa-q").value = 53;
      document.getElementById("rsa-e").value = 17;
    }
  },
  aes: {
    title: "Advanced Encryption Standard",
    badge: "AES-256",
    supportsAttack: false,
    sampleInput: "Confidential University Project 2026",
    sampleMode: "encrypt",
    applySample() {
      document.getElementById("aes-key").value = "SuperSecretKey2026";
    }
  }
};