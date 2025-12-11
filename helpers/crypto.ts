import * as Crypto from "expo-crypto";
import {
  getRandomBytes,
  argon2idDeriveKey,
  secretboxSeal,
  secretboxOpen,
} from "react-native-nacl-jsi";
import { Buffer } from "buffer";

export type EncryptedWalletBlob = {
  saltHex: string;
  nonceHex: string;
  ciphertextHex: string;
};

export const DEFAULT_ARGON2_PARAMS = {
  opsLimit: 3,
  memLimit: 32 * 1024,
  parallelism: 1,
};

const u8ToHex = (u8: Uint8Array) => {
  return Buffer.from(u8).toString("hex");
};

const hexToU8 = (hex: string) => {
  if (hex.startsWith("0x")) hex = hex.slice(2);
  return Uint8Array.from(Buffer.from(hex, "hex"));
};

export const to0x = (hex: string) => {
  return hex.startsWith("0x") ? hex : `0x${hex}`;
};

const zeroize = (u8?: Uint8Array | null) => {
  // cleanup
  if (!u8) return;
  for (let i = 0; i < u8.length; i++) u8[i] = 0;
};

export const generateRawPrivateKeyHex = (): string => {
  const u8 = getRandomBytes(32);
  const hex = u8ToHex(u8);
  zeroize(u8);
  return hex;
};

export const createEncryptedBackupBlob = async (
  rawPrivateKeyHex: string,
  passphraseBytes: Uint8Array,
  opts?: {
    kdfParams?: Partial<typeof DEFAULT_ARGON2_PARAMS>;
    meta?: Record<string, any>;
  }
): Promise<EncryptedWalletBlob> => {
  const kdfParams = { ...DEFAULT_ARGON2_PARAMS, ...(opts?.kdfParams || {}) };

  // salt
  const salt = getRandomBytes(16);

  // derive key encryption key with argon2id
  const kek = await argon2idDeriveKey(
    passphraseBytes,
    salt,
    32,
    BigInt(kdfParams.opsLimit),
    BigInt(kdfParams.memLimit)
  );

  // seal the key with secretbox
  const plaintext = hexToU8(rawPrivateKeyHex);
  const sealed = secretboxSeal(plaintext, kek);

  const blob: EncryptedWalletBlob = {
    saltHex: u8ToHex(salt),
    nonceHex: u8ToHex(sealed),
    ciphertextHex: u8ToHex(sealed),
  };

  zeroize(salt);
  zeroize(kek);
  zeroize(plaintext);
  zeroize(sealed);
  zeroize(sealed);

  return blob;
};

export const decryptBackupBlob = async (
  blob: EncryptedWalletBlob,
  passphraseBytes: Uint8Array
): Promise<string> => {
  const salt = hexToU8(blob.saltHex);
  const ops = BigInt(DEFAULT_ARGON2_PARAMS.opsLimit);
  const mem = BigInt(DEFAULT_ARGON2_PARAMS.memLimit);

  // derive key encryption key
  const kek = await argon2idDeriveKey(passphraseBytes, salt, 32, ops, mem);

  const nonce = hexToU8(blob.nonceHex);
  const sealed = hexToU8(blob.ciphertextHex);

  // secretboxOpen(sealed, key, nonce) -> plaintext Uint8Array or throws
  const plaintext = secretboxOpen(sealed, kek);
  if (!plaintext || plaintext.length === 0) {
    zeroize(kek);
    zeroize(salt);
    zeroize(nonce);
    zeroize(sealed);
    throw new Error("Decryption failed. Incorrect passphrase");
  }

  const rawHex = u8ToHex(plaintext);

  zeroize(kek);
  zeroize(salt);
  zeroize(nonce);
  zeroize(sealed);
  zeroize(plaintext);

  return rawHex;
};

export const hashPlainText = async (plainText: string): Promise<string> => {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA512,
    plainText
  );

  return hash;
};
