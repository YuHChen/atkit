import "@testing-library/jest-dom/vitest";
import Combo from "../Combo";
import { render, screen, within } from "@testing-library/react";

describe("Combo", () => {
  test("renders as expected", () => {
    render(
      <Combo id="1" name="test" recipes={[{ first: "1", second: "2" }]} />,
    );
    const combo = within(screen.getByRole("article", { name: "test" }));

    expect(combo.getByText("test")).toBeInTheDocument();
    expect(combo.getByText("id: 1")).toBeInTheDocument();
    expect(combo.getByText("1 + 2")).toBeInTheDocument();
  });
});
