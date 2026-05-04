/**
 * Calculates the optimal number of items per chunk to reach a target byte size.
 * Samples a small portion of the data to estimate average record size.
 *
 * @param data The array of items to be chunked.
 * @param targetSizeBytes The desired size of each chunk in bytes (e.g., 1024 * 1024 for 1MB).
 * @param sampleSize The number of items to sample for estimation. Default is 30.
 * @returns The number of items recommended per chunk.
 */
export function calculateOptimalChunkSize<T>(
  data: T[],
  targetSizeBytes: number,
  sampleSize: number = 30
): number {
  if (!data || data.length === 0) return 500; // Default fallback

  const actualSampleSize = Math.min(data.length, sampleSize);
  const sampleData = data.slice(0, actualSampleSize);

  // Estimate total size of sample by stringifying objects
  const totalSampleSizeBytes = sampleData.reduce(
    (acc, item) => acc + JSON.stringify(item).length,
    0
  );

  const averageItemSizeBytes = totalSampleSizeBytes / actualSampleSize;

  // Calculate items per chunk, ensuring at least 1 item per chunk
  const recommendedChunkSize = Math.floor(targetSizeBytes / averageItemSizeBytes);

  return Math.max(1, recommendedChunkSize);
}
