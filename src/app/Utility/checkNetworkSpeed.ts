const setPromiseTimeout = async (ms: number) => new Promise((_, reject) => setTimeout(reject, ms));

export async function setFetchWithTimeout(url: string, timeout: number = 5000) {
  try {
    return await Promise.race([fetch(url), setPromiseTimeout(timeout)]);
  } catch (error) {
    console.log(error);
    return { timeout: true };
  }
}
