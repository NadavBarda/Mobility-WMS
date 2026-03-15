/**
 * Generic search function to optimize array filtering.
 * @param data Array of objects to search through.
 * @param searchTerm The search string.
 * @param keys Array of object keys to search against.
 * @param limit Maximum number of results to return.
 * @param ignoreRegex Optional regex or array of regex to normalize both searchTerm and data values.
 * @returns Filtered array of objects.
 */
export function genericSearch<T>(
  data: T[],
  searchTerm: string,
  keys: (keyof T)[],
  limit: number = 100,
  ignoreRegex?: RegExp | RegExp[]
): T[] {
  if (!searchTerm || !data) {
    return data ? data.slice(0, limit) : [];
  }

  const normalize = (text: string): string => {
    let result = text.toLowerCase();
    if (ignoreRegex) {
      const regexes = Array.isArray(ignoreRegex) ? ignoreRegex : [ignoreRegex];
      regexes.forEach((regex) => {
        result = result.replace(regex, '');
      });
    }
    return result;
  };

  const normalizedSearch = normalize(searchTerm);
  const searchLen = normalizedSearch.length;
  const results: T[] = [];

  for (let i = 0; i < data.length; i++) {
    if (results.length >= limit) break;

    const item = data[i];
    let isMatch = false;

    for (let j = 0; j < keys.length; j++) {
      const val = item[keys[j]];
      if (val === undefined || val === null) continue;

      // Convert value to string and normalize it
      const strVal = normalize(String(val));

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
