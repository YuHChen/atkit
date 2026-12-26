import { HttpResponse, http } from "msw";
import AnimationThrowdown from "../index";
import { server } from "../mocks/server";
import { RawAnimationThrowdownApi, Api, ApiResult } from "../types";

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
        errorTestHelper(AnimationThrowdown[apiName].bind(AnimationThrowdown)),
      );

      test("given fetch succeeds, then transforms response and returns JSON", async () => {
        const actual =
          await AnimationThrowdown[apiName].call(AnimationThrowdown);
        checkExpectations(actual);
      });
    },
  );
});
