export function createSessionStorage(_sessionKey: string) {
  const items = new Map<string, string>();
  return {
    storage: {
      async getItem(name: string) { return items.get(name) ?? null; },
      async setItem(name: string, value: string) { items.set(name, value); },
      async removeItem(name: string) { items.delete(name); },
    },
    async setRememberSession(_remember: boolean) {},
  };
}
