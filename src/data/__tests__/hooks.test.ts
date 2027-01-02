import { renderHook, waitFor } from "@testing-library/react";
import {
  AnimationThrowdownApi,
  ApiResult,
  RawAnimationThrowdownApi,
} from "../api/types";
import { Card, CardsIndex } from "../core/card";
import { RecipeIngredient } from "../core/recipe";
import { Hooks, HOOKS } from "../hooks";

describe("hooks", () => {
  describe("useCardsIndex", () => {
    const mockFetchCardsIndex = vi.fn();
    const api = {
      fetchCardsIndex: mockFetchCardsIndex,
      fetchComboCardsIndex: () =>
        Promise.reject(new Error("should not be called")),
    } satisfies AnimationThrowdownApi;

    const useCardsDataTestHelper = async (
      mockValue: CardsIndex | Error,
      expectations: (
        r: Exclude<ReturnType<Hooks["useCardsIndex"]>, undefined>,
      ) => void,
    ) => {
      if (mockValue instanceof Error) {
        mockFetchCardsIndex.mockRejectedValueOnce(mockValue);
      } else {
        mockFetchCardsIndex.mockResolvedValueOnce(mockValue);
      }

      const { result } = renderHook(HOOKS.useCardsIndex, { initialProps: api });

      // intially undefined while loading
      expect(result.current).toBeUndefined();

      // wait for async updates
      await waitFor(() => {
        expect(result.current).not.toBeUndefined();
      });

      if (!result.current) {
        assert.fail("Expected mock result to be defined.");
      }
      expectations(result.current);
    };

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    test("returns empty index given error calling API", async () => {
      await useCardsDataTestHelper(new Error("failure"), (index) =>
        expect(index.isEmpty()).toBeTruthy(),
      );
    });

    test("returns index given successful API call", async () => {
      const card: Card = {
        name: "test",
        rarity: "common",

        type: "character",
        show: "american dad",

        id: "1",
        set: {
          id: "1",
          desc: "test set",
        },
      };
      const index = CardsIndex.empty().add(card);
      await useCardsDataTestHelper(index, (index) =>
        expect(index.get("1")).toStrictEqual(card),
      );
    });
  });

  describe("useComboCardsIndex", () => {
    const mockFetchComboCardsIndex = vi.fn();
    const api = {
      fetchCardsIndex: () => Promise.reject(new Error("should not be called")),
      fetchComboCardsIndex: mockFetchComboCardsIndex,
    } satisfies AnimationThrowdownApi;
    const mockFetchCombosData = vi.fn();
    const rawApi = {
      fetchCardsData: () => Promise.reject(new Error("should not be called")),
      fetchCombosData: mockFetchCombosData,
    } satisfies RawAnimationThrowdownApi;

    const useCombosDataTestHelper = async (
      mockComboCardsIndex: CardsIndex | Error,
      mockCombosData: ApiResult,
      expectations: (
        r: Exclude<ReturnType<Hooks["useComboCardsIndex"]>, undefined>,
      ) => void,
    ) => {
      if (mockComboCardsIndex instanceof Error) {
        mockFetchComboCardsIndex.mockRejectedValueOnce(mockComboCardsIndex);
      } else {
        mockFetchComboCardsIndex.mockResolvedValueOnce(mockComboCardsIndex);
      }
      mockFetchCombosData.mockResolvedValueOnce(mockCombosData);

      const useTestHook = (
        args: Parameters<(typeof HOOKS)["useComboCardsIndex"]>,
      ) => HOOKS.useComboCardsIndex(...args);
      const { result } = renderHook(useTestHook, {
        initialProps: [api, rawApi],
      });

      // intially undefined while loading
      expect(result.current).toBeUndefined();

      // wait for async updates
      await waitFor(() => {
        expect(result.current).not.toBeUndefined();
      });

      if (!result.current) {
        assert.fail("Expected mock result to be defined.");
      }
      expectations(result.current);
    };

    const recipeIngredientTestHelper = (id: Card["id"]): RecipeIngredient => ({
      name: `test${id}`,
      rarity: "common",

      id,
    });

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    test("returns empty data given unexpected response shapes", async () => {
      const checkEmpty = (
        actual: Exclude<ReturnType<Hooks["useComboCardsIndex"]>, undefined>,
      ) => expect(actual.size).toEqual(0);

      await useCombosDataTestHelper(CardsIndex.empty(), undefined, checkEmpty);
      await useCombosDataTestHelper(
        CardsIndex.empty(),
        ["unexpected"],
        checkEmpty,
      );
      await useCombosDataTestHelper(
        CardsIndex.empty(),
        { test: ["unexpected"] },
        checkEmpty,
      );
    });

    test("returns transformed data with missing metadata given error calling API", async () => {
      await useCombosDataTestHelper(
        new Error("failure"),
        {
          "1~2": "3",
        },
        (index) =>
          expect(index.get("3")).toStrictEqual({
            name: "unknown",
            traits: undefined,

            skills: undefined,

            type: "unknown",
            show: "unknown",

            recipes: [],

            id: "3",
            set: {
              id: "unknown",
              desc: "unknown",
            },
          }),
      );
    });

    test("returns transformed data given expected response shape and successful API call", async () => {
      await useCombosDataTestHelper(
        CardsIndex.empty()
          .add({
            name: "test1",
            rarity: "common",

            type: "character",
            show: "american dad",

            id: "1",
            set: {
              id: "1",
              desc: "test set",
            },
          })
          .add({
            name: "test2",
            rarity: "common",

            type: "object",
            show: "american dad",

            id: "2",
            set: {
              id: "1",
              desc: "test set",
            },
          })
          .add({
            name: "test3",
            rarity: "common",

            type: "combo",
            show: "american dad",

            id: "3",
            set: {
              id: "1",
              desc: "test set",
            },
          })
          .add({
            name: "test4",
            rarity: "common",

            type: "object",
            show: "american dad",

            id: "4",
            set: {
              id: "1",
              desc: "test set",
            },
          })
          .add({
            name: "test5",
            rarity: "common",

            type: "object",
            show: "american dad",

            id: "5",
            set: {
              id: "1",
              desc: "test set",
            },
          }),
        {
          "1~2": "3",
          "1~4": "3",
          // invalid combo
          "1": "incomplete",
        },
        (index) => {
          expect(index.get("incomplete")).toStrictEqual({
            name: "unknown",
            traits: undefined,

            skills: undefined,

            type: "unknown",
            show: "unknown",

            recipes: [],

            id: "incomplete",
            set: {
              id: "unknown",
              desc: "unknown",
            },
          });
          expect(index.get("3")).toStrictEqual({
            name: "test3",
            traits: undefined,

            skills: undefined,

            type: "combo",
            show: "american dad",

            recipes: [
              {
                character: recipeIngredientTestHelper("1"),
                object: recipeIngredientTestHelper("2"),
              },
              {
                character: recipeIngredientTestHelper("1"),
                object: recipeIngredientTestHelper("4"),
              },
            ],

            id: "3",
            set: {
              id: "1",
              desc: "test set",
            },
          });
        },
      );
    });
  });
});
