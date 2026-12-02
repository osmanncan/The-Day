export function firstProfileName(metadata?: Record<string, unknown>) {
  for (const value of [metadata?.name, metadata?.given_name, metadata?.full_name]) {
    if (typeof value === 'string') {
      const first = value.trim().split(/\s+/u)[0];
      if (first) return first;
    }
  }
}
