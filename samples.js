const Samples = {
    vigenere: {
        code: "VIG",
        name: "Vigenère Cipher",
        shortName: "Vigenère",
        badge: "MOD 26",
        description: "Polyalphabetic substitution using a repeating keyword to shift letters across multiple Caesar alphabets.",
        keyLabel: "Keyword (A-Z)",
        keyPlaceholder: "e.g., CIPHER",
        keyHint: "Enter alphabetic letters A-Z.",
        supportsDecrypt: true,
        example: { text: "HELLO CIPHERVAULT", key: "CIPHER" }
    },

    otp: {
        code: "OTP",
        name: "One-Time Pad",
        shortName: "OTP",
        badge: "VERNAM / XOR",
        description: "Perfect secrecy cipher combining plaintext with a random secret key of equal byte length via Bitwise XOR.",
        keyLabel: "One-Time Key (Same byte length)",
        keyPlaceholder: "Same length as text",
        keyHint: "Key byte length must match input byte length.",
        supportsDecrypt: true,
        example: { text: "HELLO", key: "XMCKL" }
    },

    hill: {
        code: "HILL",
        name: "Hill Cipher",
        shortName: "Hill",
        badge: "MATRIX",
        description: "Linear algebra block cipher encrypting pairs of letters using invertible 2×2 matrices modulo 26.",
        keyLabel: "2×2 Matrix Key",
        keyPlaceholder: "e.g., 3 3 2 5",
        keyHint: "Enter 4 integers or 4 letters with invertible determinant mod 26.",
        supportsDecrypt: true,
        example: { text: "HELP", key: "3 3 2 5" }
    },

    rsa: {
        code: "RSA",
        name: "RSA (Rivest–Shamir–Adleman)",
        shortName: "RSA",
        badge: "RSA-OAEP",
        description: "Asymmetric public-key cryptosystem encrypting with a public key and decrypting with a matching private key.",
        keyLabel: "Active Key (Public / Private JWK)",
        keyPlaceholder: "Click Generate Keys or paste JWK",
        keyHint: "Public key encrypts; private key decrypts.",
        supportsDecrypt: true,
        example: { text: "Secret RSA Message", key: "" }
    },

    aes: {
        code: "AES",
        name: "AES (Advanced Encryption Standard)",
        shortName: "AES",
        badge: "AES-256-GCM",
        description: "Industry-standard symmetric authenticated encryption using PBKDF2 key derivation and 256-bit GCM.",
        keyLabel: "Passphrase / Secret Key",
        keyPlaceholder: "Enter secret passphrase",
        keyHint: "Derives a 256-bit key with random salt and IV.",
        supportsDecrypt: true,
        example: { text: "Top secret AES payload", key: "CipherVault2026" }
    },

    railfence: {
        code: "RAIL",
        name: "Rail Fence Cipher",
        shortName: "Rail Fence",
        badge: "ZIG-ZAG",
        description: "Transposition cipher writing message characters diagonally across rails and reading row by row.",
        keyLabel: "Number of Rails",
        keyPlaceholder: "e.g., 3",
        keyHint: "Enter an integer >= 2.",
        supportsDecrypt: true,
        example: { text: "DEFEND THE EAST WALL", key: "3" }
    },

    jefferson: {
        code: "JEFF",
        name: "Jefferson Disk / Cylinder",
        shortName: "Jefferson",
        badge: "CYLINDER",
        description: "Mechanical wheel cipher permuting alphabetic characters across ordered rotating disks.",
        keyLabel: "Shift | Disk Order (1-6)",
        keyPlaceholder: "e.g., 3 | 2 1 4 5 6 3",
        keyHint: "Enter shift offset (optional '| 1 2 3 4 5 6' disk order).",
        supportsDecrypt: true,
        example: { text: "ATTACK AT DAWN", key: "3 | 2 1 4 5 6 3" }
    },

    playfair: {
        code: "PLAY",
        name: "Playfair Cipher",
        shortName: "Playfair",
        badge: "5×5 GRID",
        description: "Digraph substitution cipher encrypting letter pairs using a 5×5 keyword matrix (I/J combined).",
        keyLabel: "Keyword (A-Z)",
        keyPlaceholder: "e.g., MONARCHY",
        keyHint: "Alphabetic keyword A-Z.",
        supportsDecrypt: true,
        example: { text: "HIDE THE GOLD", key: "MONARCHY" }
    },

    caesar: {
        code: "CAES",
        name: "Caesar Cipher",
        shortName: "Caesar",
        badge: "SHIFT 26",
        description: "Monoalphabetic substitution shifting every letter by a fixed integer offset modulo 26.",
        keyLabel: "Shift Value (Number)",
        keyPlaceholder: "e.g., 5",
        keyHint: "Enter an integer shift.",
        supportsDecrypt: true,
        example: { text: "ATTACK AT DAWN", key: "5" }
    },

    sha2: {
        code: "SHA2",
        name: "SHA-2 Family (SHA-256, SHA-512)",
        shortName: "SHA-2",
        badge: "DIGEST",
        description: "One-way cryptographic hash functions producing fixed-length 256-bit or 512-bit hex digests.",
        keyLabel: "Hash Variant (SHA-256 or SHA-512)",
        keyPlaceholder: "SHA-256 or SHA-512",
        keyHint: "One-way hash (no decryption).",
        supportsDecrypt: false,
        example: { text: "Verify data integrity", key: "SHA-256" }
    }
};