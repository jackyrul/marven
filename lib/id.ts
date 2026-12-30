let counter = 0;

/** Unique even when several records are created within the same millisecond. */
export function createId(prefix: string): string {
  counter = (counter + 1) % 46656;
  const random = Math.floor(Math.random() * 46656);
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36).padStart(3, '0')}${random
    .toString(36)
    .padStart(3, '0')}`;
}
