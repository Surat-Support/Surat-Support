const ADMIN_EMAIL_HASH = "f3f0423a21243539b6d6d1874bc4b6069631e1ea059d20548be369e6be7e62aa";
const ADMIN_PASSWORD_HASH = "384face6eac22067b20650e0bd7c4ddfb037f9cbd1151b7d91ef870f8e69ad4c";
const ADMIN_SECRET_KEY_HASH = "fc67b692583509e464b3958c86482cb75aad5e2af36773c9e42a31436e7d7d65";

const SESSION_KEY = "dahej_admin_session";
const CRYPTO_SALT_KEY = "DahejSupport_2026_Crypto_Key_Salt_#$";

export interface AdminSession {
  email: string;
  loginTime: number;
}

// Pure JS Synchronous SHA-256 implementation
function sha256Sync(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  
  const words: number[] = [];
  const asciiLength = ascii.length;
  const maxWord = 0xffffffff;
  
  const hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  let i;
  const wordsCount = ((asciiLength + 8) >> 6) + 1;
  const blocksCount = wordsCount * 16;
  
  for (i = 0; i < blocksCount; i++) words[i] = 0;
  for (i = 0; i < asciiLength; i++) {
    words[i >> 2] |= (ascii.charCodeAt(i) & 0xff) << ((3 - (i & 3)) * 8);
  }
  words[asciiLength >> 2] |= 0x80 << ((3 - (asciiLength & 3)) * 8);
  words[blocksCount - 1] = asciiLength * 8;

  for (let blockIndex = 0; blockIndex < blocksCount; blockIndex += 16) {
    const w: number[] = [];
    for (i = 0; i < 16; i++) w[i] = words[blockIndex + i];
    for (i = 16; i < 64; i++) {
      const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) & maxWord;
    }

    let a = hash[0];
    let b = hash[1];
    let c = hash[2];
    let d = hash[3];
    let e = hash[4];
    let f = hash[5];
    let g = hash[6];
    let h = hash[7];

    for (i = 0; i < 64; i++) {
      const s1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + k[i] + w[i]) & maxWord;
      const s0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) & maxWord;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) & maxWord;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) & maxWord;
    }

    hash[0] = (hash[0] + a) & maxWord;
    hash[1] = (hash[1] + b) & maxWord;
    hash[2] = (hash[2] + c) & maxWord;
    hash[3] = (hash[3] + d) & maxWord;
    hash[4] = (hash[4] + e) & maxWord;
    hash[5] = (hash[5] + f) & maxWord;
    hash[6] = (hash[6] + g) & maxWord;
    hash[7] = (hash[7] + h) & maxWord;
  }

  let result = "";
  for (i = 0; i < 8; i++) {
    result += (hash[i] >>> 0).toString(16).padStart(8, "0");
  }
  return result;
}

// UTF-8 safe XOR Encryption/Decryption for browser and server
export function encryptXOR(text: string, key: string): string {
  try {
    const bytes = new TextEncoder().encode(text);
    const keyBytes = new TextEncoder().encode(key);
    const xorBytes = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      xorBytes[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    let binary = "";
    for (let i = 0; i < xorBytes.length; i++) {
      binary += String.fromCharCode(xorBytes[i]);
    }
    if (typeof window !== "undefined" && window.btoa) {
      return window.btoa(binary);
    }
    return Buffer.from(xorBytes).toString("base64");
  } catch {
    return "";
  }
}

export function decryptXOR(base64: string, key: string): string {
  if (!base64) return "";
  try {
    let binary = "";
    if (typeof window !== "undefined" && window.atob) {
      binary = window.atob(base64);
    } else {
      binary = Buffer.from(base64, "base64").toString("binary");
    }
    const xorBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      xorBytes[i] = binary.charCodeAt(i);
    }
    const keyBytes = new TextEncoder().encode(key);
    const decryptedBytes = new Uint8Array(xorBytes.length);
    for (let i = 0; i < xorBytes.length; i++) {
      decryptedBytes[i] = xorBytes[i] ^ keyBytes[i % keyBytes.length];
    }
    return new TextDecoder().decode(decryptedBytes);
  } catch {
    // Fallback for legacy format
    try {
      let legacyText = "";
      if (typeof window !== "undefined" && window.atob) {
        legacyText = decodeURIComponent(escape(window.atob(base64)));
      } else {
        legacyText = Buffer.from(base64, "base64").toString("binary");
      }
      let result = "";
      for (let i = 0; i < legacyText.length; i++) {
        result += String.fromCharCode(legacyText.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return result;
    } catch {
      return "";
    }
  }
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const sessionStrEnc = localStorage.getItem(SESSION_KEY);
    if (!sessionStrEnc) return false;
    
    const sessionStr = decryptXOR(sessionStrEnc, CRYPTO_SALT_KEY);
    if (!sessionStr) return false;
    
    const session: AdminSession = JSON.parse(sessionStr);
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - session.loginTime > sevenDays) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error checking auth status", error);
    return false;
  }
}

export function loginWithVerifiedEmail(email: string): boolean {
  if (typeof window === "undefined") return false;

  const checkEmail = email.trim().toLowerCase();
  
  // Only authorized admin email can establish session
  if (checkEmail !== "dahejsupport@gmail.com") {
    return false;
  }

  const session: AdminSession = {
    email: checkEmail,
    loginTime: Date.now(),
  };

  const encryptedSession = encryptXOR(JSON.stringify(session), CRYPTO_SALT_KEY);
  localStorage.setItem(SESSION_KEY, encryptedSession);
  return true;
}

export function login(email: string, password: string, secretKey: string): boolean {
  if (typeof window === "undefined") return false;

  const checkEmail = email.trim().toLowerCase();
  
  // Compute hashes of input fields
  const checkEmailHash = sha256Sync(checkEmail);
  const checkPasswordHash = sha256Sync(password);
  const checkSecretHash = sha256Sync(secretKey.trim());

  if (
    checkEmailHash === ADMIN_EMAIL_HASH &&
    checkPasswordHash === ADMIN_PASSWORD_HASH &&
    checkSecretHash === ADMIN_SECRET_KEY_HASH
  ) {
    const session: AdminSession = {
      email: checkEmail,
      loginTime: Date.now(),
    };
    
    const encryptedSession = encryptXOR(JSON.stringify(session), CRYPTO_SALT_KEY);
    localStorage.setItem(SESSION_KEY, encryptedSession);
    return true;
  }

  return false;
}

export function logout(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const sessionStrEnc = localStorage.getItem(SESSION_KEY);
    if (!sessionStrEnc) return null;
    
    const sessionStr = decryptXOR(sessionStrEnc, CRYPTO_SALT_KEY);
    if (!sessionStr) return null;
    
    return JSON.parse(sessionStr);
  } catch {
    return null;
  }
}
