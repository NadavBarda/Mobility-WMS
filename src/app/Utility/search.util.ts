/**
 * Generic search function to optimize array filtering.
 * @param data Array of objects to search through.
 * @param searchTerm The search string.
 * @param keys Array of object keys to search against.
 * @param limit Maximum number of results to return.
 * @returns Filtered array of objects.
 */
export function genericSearch<T>(
  data: T[],
  searchTerm: string,
  keys: (keyof T)[],
  limit: number = 100
): T[] {
  if (!searchTerm || !data) {
    return data ? data.slice(0, limit) : [];
  }

  const normalizedSearch = searchTerm.toLowerCase();
  const searchLen = normalizedSearch.length;
  const results: T[] = [];

  for (let i = 0; i < data.length; i++) {
    if (results.length >= limit) break;

    const item = data[i];
    let isMatch = false;

    for (let j = 0; j < keys.length; j++) {
      const val = item[keys[j]];
      if (val === undefined || val === null) continue;

      // Convert value to string and lowercase it
      const strVal = String(val).toLowerCase();

      if (searchLen <= 2) {
        // For short terms, match beginning of string
        if (strVal.startsWith(normalizedSearch)) {
          isMatch = true;
          break;
        }
      } else {
        // For longer terms, match any part of the string
        if (strVal.includes(normalizedSearch)) {
          isMatch = true;
          break;
        }
      }
    }

    if (isMatch) {
      results.push(item);
    }
  }

  return results;
}
