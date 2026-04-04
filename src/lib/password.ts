import { scryptAsync } from "@noble/hashes/scrypt.js";

// Configuration matching better-auth's defaults
const config = {
    N: 16384,
    r: 16,
    p: 1,
    dkLen: 64,
};

// Helper to convert bytes to hex
function bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

// Generate scrypt key
async function generateKey(password: string, salt: string): Promise<Uint8Array> {
    return await scryptAsync(password.normalize("NFKC"), salt, {
        N: config.N,
        p: config.p,
        r: config.r,
        dkLen: config.dkLen,
        maxmem: 128 * config.N * config.r * 2,
    });
}

/**
 * Hash password using scrypt (compatible with better-auth)
 * Returns format: salt:hash (both hex-encoded)
 */
export async function hashPassword(password: string): Promise<string> {
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const salt = bytesToHex(saltBytes);
    const key = await generateKey(password, salt);
    return `${salt}:${bytesToHex(key)}`;
}
