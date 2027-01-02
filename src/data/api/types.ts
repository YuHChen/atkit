import { CardsIndex } from "../core/card";
import { Json } from "../types";

export type ApiResult = Json | undefined;

export type Api = () => Promise<ApiResult>;

export interface RawAnimationThrowdownApi {
  fetchCardsData: Api;
  fetchCombosData: Api;
}

export interface AnimationThrowdownApi {
  fetchCardsIndex: () => Promise<CardsIndex>;
  fetchComboCardsIndex: () => Promise<CardsIndex>;
}
