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
