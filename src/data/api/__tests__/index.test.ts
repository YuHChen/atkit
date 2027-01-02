import { HttpResponse, http } from "msw";
import { INSTANCE, RAW_INSTANCE } from "../index";
import { server } from "../mocks/server";
import {
  AnimationThrowdownApi,
  Api,
  ApiResult,
  RawAnimationThrowdownApi,
} from "../types";

describe("Raw Animation Throwdown APIs", () => {
  beforeAll(() => server.listen());

  beforeEach(() => server.resetHandlers());

  afterAll(() => server.close());

  const errorTestHelper = (api: Api) => async () => {
    server.use(
      http.get("*", () =>
        HttpResponse.json(
          { status: "Error" },
          {
            status: 400,
          },
        ),
      ),
    );

    const actual = await api();

    expect(actual).toEqual({
      status: "Error",
    });
  };

  type ApiTestParams = {
    apiName: keyof RawAnimationThrowdownApi;
    expectations: (actual: ApiResult) => void;
  };

  const fetchCardsDataExpectations = (actual: ApiResult) => {
    expect(actual).toBeDefined();
    expect(actual).not.toBeNull();
    expect(typeof actual).toEqual("object");
    expect(actual).toHaveProperty("id", "10076");
    expect(actual).toHaveProperty("name", "Stewie");
  };

  const fetchCombosDataExpectations = (actual: ApiResult) => {
    expect(actual).toBeDefined();
    expect(actual).not.toBeNull();
    expect(typeof actual).toEqual("object");
    expect(actual).toHaveProperty("10009~10051", "15178|");
  };

  describe.each`
    apiName              | expectations
    ${"fetchCardsData"}  | ${fetchCardsDataExpectations}
    ${"fetchCombosData"} | ${fetchCombosDataExpectations}
  `(
    "$apiName",
    ({ apiName, expectations: checkExpectations }: ApiTestParams) => {
      test(
        "given fetch fails, then transforms response and returns error JSON",
        errorTestHelper(RAW_INSTANCE[apiName].bind(RAW_INSTANCE)),
      );

      test("given fetch succeeds, then transforms response and returns JSON", async () => {
        const actual = await RAW_INSTANCE[apiName].call(RAW_INSTANCE);
        checkExpectations(actual);
      });
    },
  );
});

describe("Animation Throwdown APIs", () => {
  beforeAll(() => server.listen());

  beforeEach(() => server.resetHandlers());

  afterAll(() => server.close());

  const errorTestHelper =
    (api: AnimationThrowdownApi[keyof AnimationThrowdownApi]) => async () => {
      server.use(
        http.get("*", () =>
          HttpResponse.json(
            { status: "Error" },
            {
              status: 400,
            },
          ),
        ),
      );

      const actual = await api();

      expect(actual.get("status")).toEqual("Error");
    };

  describe("fetchCardsIndex", () => {
    test(
      "given fetch fails, then transforms response and returns corrupted index",
      errorTestHelper(INSTANCE.fetchCardsIndex.bind(INSTANCE)),
    );

    test("given fetch succeeds, then transforms response and returns JSON", async () => {
      const actual = await INSTANCE.fetchCardsIndex();

      expect(actual).toBeDefined();
      expect(actual).not.toBeNull();
      expect(typeof actual).toEqual("object");
      expect(actual.get("10076")?.name).toEqual("Stewie");
    });
  });

  describe("fetchComboCardsIndex", () => {
    test(
      "given fetch fails, then transforms response and returns corrupted index",
      errorTestHelper(INSTANCE.fetchComboCardsIndex.bind(INSTANCE)),
    );

    test("given fetch succeeds, then transforms response and returns JSON", async () => {
      const actual = await INSTANCE.fetchComboCardsIndex();

      expect(actual).toBeDefined();
      expect(actual).not.toBeNull();
      expect(typeof actual).toEqual("object");
      expect(actual.get("15178")?.name).toEqual("Xerxes the Falcon");
    });
  });
});
