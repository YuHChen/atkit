import { RawAnimationThrowdownApi, Api, ApiResult } from "../types";
import { Cache, CacheCtor } from "./types";

class CachedRawAnimationThrowdownApi implements RawAnimationThrowdownApi {
  private animationThrowdownApi: RawAnimationThrowdownApi;
  private cache: Cache;

  constructor(api: RawAnimationThrowdownApi, cache: Cache) {
    this.animationThrowdownApi = api;
    this.cache = cache;
  }

  /**
   * Wraps an individual API with the cache.
   *
   * @param api The underlying API call to cache.
   * @returns `ApiResult` from cache or underlying API.
   */
  private async withCache(api: Api): Promise<ApiResult> {
    const key = api.name;
    if (await this.cache.contains(key)) {
      return this.cache.get(key);
    } else {
      const value = api.call(this.animationThrowdownApi);
      // cache asynchronously
      this.cache.put(key, value).catch((err) => {
        console.warn(`Failed to cache ${key}`, err);
      });
      // cache put returns previous data, so return fetched data instead
      return value;
    }
  }

  fetchCardsData() {
    return this.withCache(this.animationThrowdownApi.fetchCardsData);
  }

  fetchCombosData() {
    return this.withCache(this.animationThrowdownApi.fetchCombosData);
  }
}

/**
 * Wraps an `RawAnimationThrowdownApi` with a `Cache`.
 *
 * @param api The underlying `RawAnimationThrowdownApi` to cache.
 * @param cacheOrCtor The `Cache` implementation or constructor.
 * @returns `RawAnimationThrowdownApi` with caching capabilities.
 */
const rawWithCache = (
  api: RawAnimationThrowdownApi,
  cacheOrCtor: Cache | CacheCtor,
): RawAnimationThrowdownApi => {
  const cache =
    typeof cacheOrCtor === "object" ? cacheOrCtor : new cacheOrCtor();
  return new CachedRawAnimationThrowdownApi(api, cache);
};

export default rawWithCache;
