/** Turns user input like "12345" into a number. Returns null if it is not a valid ID. */
export function parseId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return id <= 99999 ? id : null;
}

/** Returns a random ID between 0 and 99999 that is not in use yet. */
export function generateId(existingIds = []) {
  const usedIds = new Set(existingIds);
  if (usedIds.size > 99999) throw new Error('No free IDs left');

  let id;
  do {
    id = Math.floor(Math.random() * 100000);
  } while (usedIds.has(id));
  return id;
}

/** Returns true only for real calendar dates written as yyyy-MM-dd. */
export function isValidDate(dateString) {
  if (
    typeof dateString !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return false;
  }
  const date = new Date(`${dateString}T00:00:00Z`);
  // The second check catches dates like 2026-02-30 that JavaScript would roll over.
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  );
}
