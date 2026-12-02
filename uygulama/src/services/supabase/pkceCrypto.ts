import { Platform } from 'react-native';
import { CryptoDigestAlgorithm, digest, getRandomValues } from 'expo-crypto';

if (Platform.OS !== 'web') {
  const crypto = globalThis.crypto ?? Object.create(null);
  if (!crypto.getRandomValues) {
    Object.defineProperty(crypto, 'getRandomValues', { value: getRandomValues });
  }
  const subtle = crypto.subtle ?? Object.create(null);
  if (!subtle.digest) {
    Object.defineProperty(subtle, 'digest', {
      value: (algorithm: string, data: BufferSource) => {
        if (algorithm !== 'SHA-256') return Promise.reject(new Error('Unsupported PKCE digest.'));
        return digest(CryptoDigestAlgorithm.SHA256, data);
      },
    });
  }
  if (!crypto.subtle) Object.defineProperty(crypto, 'subtle', { value: subtle });
  if (!globalThis.crypto) Object.defineProperty(globalThis, 'crypto', { value: crypto });
}
