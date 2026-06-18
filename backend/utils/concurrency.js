/**
 * Runs async mapFn over items with a max concurrency, so a 200-row CSV
 * doesn't fire 200 simultaneous Groq requests (which would hit rate limits).
 */
async function mapWithConcurrency(items, concurrency, mapFn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex++;
      results[currentIndex] = await mapFn(items[currentIndex], currentIndex);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, worker);
  await Promise.all(workers);
  return results;
}

module.exports = { mapWithConcurrency };
