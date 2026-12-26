import MemoryCache from "./cache/MemoryCache";
import rawWithCache from "./cache/withCache";
import { RawAnimationThrowdownApi, ApiResult } from "./types";

export const RAW_ENDPOINTS = {
  CARDS: new URL("../../assets/data/cards.json", import.meta.url).href,
  COMBOS: new URL("../../assets/data/combos.json", import.meta.url).href,
};

class RawAnimationThrowdown implements RawAnimationThrowdownApi {
  private async fetchData(url: string): Promise<ApiResult> {
    const response = await fetch(url);
    return response.json() as Promise<ApiResult>;
  }

  fetchCardsData(): Promise<ApiResult> {
    return this.fetchData(RAW_ENDPOINTS.CARDS);
  }

  fetchCombosData(): Promise<ApiResult> {
    return this.fetchData(RAW_ENDPOINTS.COMBOS);
  }
}

const RAW_INSTANCE = new RawAnimationThrowdown();
const CACHED_RAW_INSTANCE = rawWithCache(RAW_INSTANCE, MemoryCache);

export default RAW_INSTANCE;

export { CACHED_RAW_INSTANCE as CachedRawAnimationThrowdown };
