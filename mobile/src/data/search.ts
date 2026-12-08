// Finds names that contain the typed text. The same Hindi letter can be typed as one character or two
// (for example ढ़), so both sides are brought to one form first.
const clean = (text: string) => text.normalize('NFC').trim().toLowerCase();

export function matching<T extends { name: string }>(options: T[], query: string, max = 5): T[] {
  const q = clean(query);
  // Nothing to offer once the field already holds exactly one of the names
  if (options.some((o) => clean(o.name) === q)) return [];
  return options.filter((o) => clean(o.name).includes(q)).slice(0, max);
}
