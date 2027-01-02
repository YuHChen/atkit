import { CardsIndex } from "../core/card";
import MemoryCache from "./cache/MemoryCache";
import rawWithCache from "./cache/withCache";
import {
  AnimationThrowdownApi,
  ApiResult,
  RawAnimationThrowdownApi,
} from "./types";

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

export const RAW_INSTANCE = new RawAnimationThrowdown();
const CACHED_RAW_INSTANCE = rawWithCache(RAW_INSTANCE, MemoryCache);

export { CACHED_RAW_INSTANCE as CachedRawAnimationThrowdown };

export const ENDPOINTS = {
  CHARACTERS: new URL(
    "../../assets/data/cards/characters.json",
    import.meta.url,
  ).href,
  OBJECTS: new URL("../../assets/data/cards/objects.json", import.meta.url)
    .href,
  POWER_CARDS: new URL(
    "../../assets/data/cards/powerCards.json",
    import.meta.url,
  ).href,
  COMBOS: new URL("../../assets/data/cards/combos.json", import.meta.url).href,
};

class AnimationThrowdown implements AnimationThrowdownApi {
  private async fetchCardsSubIndex(url: string): Promise<CardsIndex> {
    const response = await fetch(url);
    return CardsIndex.deserialize(await response.text());
  }

  async fetchCardsIndex(): Promise<CardsIndex> {
    return Promise.all(
      [ENDPOINTS.CHARACTERS, ENDPOINTS.OBJECTS, ENDPOINTS.POWER_CARDS].map(
        (url) => this.fetchCardsSubIndex(url),
      ),
    ).then((indices) => CardsIndex.merge(...indices));
  }

  async fetchComboCardsIndex(): Promise<CardsIndex> {
    return Promise.all(
      [ENDPOINTS.CHARACTERS, ENDPOINTS.OBJECTS, ENDPOINTS.COMBOS].map((url) =>
        this.fetchCardsSubIndex(url),
      ),
    ).then((indices) => CardsIndex.merge(...indices));
  }
}

export const INSTANCE = new AnimationThrowdown();
