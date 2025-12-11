import { MMKV } from "react-native-mmkv";
import type { Storage } from "@reown/appkit-react-native";
import { safeJsonParse, safeJsonStringify } from "@walletconnect/safe-json";

/** keys
 * accaddress
 * r_secretkey
 * s_pinhash
 * balancehidden
 * unhidewithpin
 */

export const storage = new MMKV({
  id: "stacq.store",
  encryptionKey: process.env.EXPO_PUBLIC_MMKV_KEY ?? "",
});

export const reownStorage: Storage = {
  getKeys: async () => {
    return storage.getAllKeys();
  },
  getEntries: async <T = any>(): Promise<[string, T][]> => {
    function parseEntry(key: string): [string, any] {
      const value = storage.getString(key);
      return [key, safeJsonParse(value ?? "")];
    }

    const keys = storage.getAllKeys();
    return keys.map(parseEntry);
  },
  setItem: async <T = any>(key: string, value: T) => {
    return storage.set(key, safeJsonStringify(value));
  },
  getItem: async <T = any>(key: string): Promise<T | undefined> => {
    const item = storage.getString(key);
    if (typeof item === "undefined" || item === null) {
      return undefined;
    }

    return safeJsonParse(item) as T;
  },
  removeItem: async (key: string) => {
    return storage.delete(key);
  },
};
