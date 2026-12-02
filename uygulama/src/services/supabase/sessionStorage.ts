import AsyncStorage from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const keyOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

const encryptedStorage = {
  async getItem(name: string) {
    const ciphertext = await AsyncStorage.getItem(name);
    if (!ciphertext) return null;
    const encodedKey = await SecureStore.getItemAsync(name, keyOptions);
    if (!encodedKey) {
      await AsyncStorage.removeItem(name);
      return null;
    }
    try {
      const key = await AESEncryptionKey.import(encodedKey, 'base64');
      const plaintext = await aesDecryptAsync(AESSealedData.fromCombined(ciphertext), key);
      return new TextDecoder().decode(plaintext);
    } catch {
      await this.removeItem(name);
      return null;
    }
  },
  async setItem(name: string, value: string) {
    const encodedKey = await SecureStore.getItemAsync(name, keyOptions);
    const key = encodedKey ? await AESEncryptionKey.import(encodedKey, 'base64') : await AESEncryptionKey.generate();
    if (!encodedKey) await SecureStore.setItemAsync(name, await key.encoded('base64'), keyOptions);
    const ciphertext = await aesEncryptAsync(new TextEncoder().encode(value), key);
    await AsyncStorage.setItem(name, await ciphertext.combined('base64'));
  },
  async removeItem(name: string) {
    await SecureStore.deleteItemAsync(name, keyOptions);
    await AsyncStorage.removeItem(name);
  },
};

export function createSessionStorage(sessionKey: string) {
  const preferenceKey = `${sessionKey}-remember`;
  let temporarySession: string | null = null;
  const canPersist = async () => await AsyncStorage.getItem(preferenceKey) !== 'off';

  return {
    storage: {
      async getItem(name: string) {
        if (name === sessionKey && !await canPersist()) return temporarySession;
        return encryptedStorage.getItem(name);
      },
      async setItem(name: string, value: string) {
        if (name === sessionKey && !await canPersist()) {
          temporarySession = value;
        } else {
          await encryptedStorage.setItem(name, value);
        }
      },
      async removeItem(name: string) {
        if (name === sessionKey) temporarySession = null;
        await encryptedStorage.removeItem(name);
      },
    },
    async setRememberSession(remember: boolean) {
      if (!remember || !await canPersist()) await encryptedStorage.removeItem(sessionKey);
      await AsyncStorage.setItem(preferenceKey, remember ? 'on' : 'off');
    },
  };
}
