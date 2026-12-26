import { Mock, vi } from "vitest";
import { RawAnimationThrowdownApi } from "../../types";
import { Cache, CacheCtor } from "../types";
import rawWithCache from "../withCache";

describe("rawWithCache", () => {
  const mockAnimationThrowdownApi: RawAnimationThrowdownApi = {
    fetchCardsData: vi.fn(),
    fetchCombosData: vi.fn(),
  };

  const mockContains = vi.fn();
  const mockGet = vi.fn();
  const mockPut = vi.fn();
  const mockCache: Cache = {
    contains: mockContains,
    get: mockGet,
    put: mockPut,
    clear: vi.fn(),
    reset: vi.fn(),
  };

  const mockCacheCtor: CacheCtor = vi.fn();

  const mockFns = Object.values(mockAnimationThrowdownApi).concat(
    Object.values(mockCache),
  ) as Mock[];

  beforeEach(() => {
    for (const mockFn of mockFns) {
      mockFn.mockClear();
    }
  });

  test("given cache implementation, then returns api wrapped with cache", () => {
    const actual = rawWithCache(mockAnimationThrowdownApi, mockCache);

    expect(actual).toBeDefined();
    expect(actual).not.toBeNull();
  });

  test("given cache constructor, then returns api wrapped with cache", () => {
    const actual = rawWithCache(mockAnimationThrowdownApi, mockCacheCtor);

    expect(mockCacheCtor).toBeCalledTimes(1);
    expect(actual).toBeDefined();
    expect(actual).not.toBeNull();
  });

  type CachedApiTestParams = {
    apiName: keyof RawAnimationThrowdownApi;
    mockApi: Mock;
  };

  describe.each`
    apiName              | mockApi
    ${"fetchCardsData"}  | ${mockAnimationThrowdownApi.fetchCardsData}
    ${"fetchCombosData"} | ${mockAnimationThrowdownApi.fetchCombosData}
  `("$apiName", ({ apiName, mockApi }: CachedApiTestParams) => {
    test("given api was not cached, then calls api and returns value", async () => {
      const cachedApi = rawWithCache(mockAnimationThrowdownApi, mockCache);

      mockContains.mockResolvedValue(false);
      mockPut.mockImplementationOnce(((_, result) => result) as Cache["put"]);

      mockApi.mockResolvedValue({ hello: "world" });

      const actual = await cachedApi[apiName].call(cachedApi);

      expect(mockApi).toBeCalledTimes(1);
      expect(actual).toBeDefined();
      expect(actual).not.toBeNull();
      expect(actual).toEqual({ hello: "world" });
    });

    test("given api was cached, then does not call api and returns from cache", async () => {
      const cachedApi = rawWithCache(mockAnimationThrowdownApi, mockCache);

      mockContains.mockResolvedValue(true);
      mockGet.mockResolvedValue({ hello: "cached world" });

      const actual = await cachedApi[apiName].call(cachedApi);

      expect(mockApi).not.toHaveBeenCalled();
      expect(actual).toBeDefined();
      expect(actual).not.toBeNull();
      expect(actual).toEqual({ hello: "cached world" });
    });

    test("given api fails to cache, then calls api on next invocation", async () => {
      const cachedApi = rawWithCache(mockAnimationThrowdownApi, mockCache);

      mockContains.mockResolvedValue(false);
      mockPut
        .mockImplementationOnce(((_, _result) =>
          Promise.reject(new Error("test"))) as Cache["put"])
        .mockImplementationOnce(((_, result) => result) as Cache["put"]);

      mockApi.mockResolvedValue({ hello: "world" });

      await cachedApi[apiName].call(cachedApi);
      await cachedApi[apiName].call(cachedApi);

      expect(mockApi).toBeCalledTimes(2);
    });
  });
});
