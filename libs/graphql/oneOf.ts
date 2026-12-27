/** Text from a select, a URL or the AI -> an enum value, or the fallback when it is not one. */
export function oneOf<T extends string, F>(values: Record<string, T>, text: unknown, fallback: F): T | F {
  return (Object.values(values) as unknown[]).includes(text) ? (text as T) : fallback;
}
