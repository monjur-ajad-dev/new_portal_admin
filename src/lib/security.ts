import CryptoJS from 'crypto-js';

const SECRET = process.env.NEXT_PUBLIC_ENCRYPTION_SECRET || 'default_secret_change_me';
const ITERATIONS = parseInt(process.env.NEXT_PUBLIC_ENCRYPTION_ITERATIONS || '10000');
const KEY_LENGTH = parseInt(process.env.NEXT_PUBLIC_ENCRYPTION_KEY_LENGTH || '32');

/**
 * Derive key using PBKDF2 (matching Laravel hash_pbkdf2)
 */
function deriveKey(salt: CryptoJS.lib.WordArray): CryptoJS.lib.WordArray {
    return CryptoJS.PBKDF2(SECRET, salt, {
        keySize: KEY_LENGTH / 4, // crypto-js uses words (4 bytes each)
        iterations: ITERATIONS,
        hasher: CryptoJS.algo.SHA256
    });
}

/**
 * Encrypt data to JSON payload with IV and Salt
 */
export function encrypt(data: any) {
    const json = JSON.stringify(data);
    const salt = CryptoJS.lib.WordArray.random(16);
    const key = deriveKey(salt);
    const iv = CryptoJS.lib.WordArray.random(16);
    
    const encrypted = CryptoJS.AES.encrypt(json, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return {
        payload: encrypted.ciphertext.toString(CryptoJS.enc.Base64),
        iv: iv.toString(CryptoJS.enc.Base64),
        salt: salt.toString(CryptoJS.enc.Base64)
    };
}

/**
 * Decrypt data from payload, IV, and Salt
 */
export function decrypt(payload: string, ivBase64: string, saltBase64: string) {
    try {
        const salt = CryptoJS.enc.Base64.parse(saltBase64);
        const iv = CryptoJS.enc.Base64.parse(ivBase64);
        const key = deriveKey(salt);
        
        const decrypted = CryptoJS.AES.decrypt(payload, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });

        const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
        return JSON.parse(decryptedText);
    } catch (error) {
        console.error('Decryption failed:', error);
        return null;
    }
}
