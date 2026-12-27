import "@testing-library/jest-dom/vitest";
import Combo from "../Combo";
import { render, screen, within } from "@testing-library/react";

describe("Combo", () => {
  test("renders as expected", () => {
    render(
      <Combo
        name="test"
        traits={["animal"]}

        skills={[
          {
            name: "bodyguard",
            value: "*",
          },
          {
            name: "heal",
            value: "*",
            modifier: "animal",
          },
        ]}

        type="combo"
        show="american dad"

        recipes={[
          {
            character: {
              name: "char 1",
              rarity: "common",

              id: "1",
            },
            object: {
              name: "obj 2",
              rarity: "common",

              id: "2",
            },
          },
        ]}

        id="3"
        set={{
          id: "set 1",
          desc: "test set",
        }}
      />,
    );
    const combo = within(screen.getByRole("article", { name: "test" }));

    expect(combo.getByText("test")).toBeInTheDocument();
    expect(combo.getByText("traits: animal")).toBeInTheDocument();
    expect(combo.getByText("bodyguard: *")).toBeInTheDocument();
    expect(combo.getByText("heal: * (animal)")).toBeInTheDocument();
    expect(combo.getByText("type: combo")).toBeInTheDocument();
    expect(combo.getByText("show: american dad")).toBeInTheDocument();
    expect(combo.getByText("id: 3")).toBeInTheDocument();
    expect(combo.getByText("set: set 1 | test set")).toBeInTheDocument();
    expect(combo.getByText("char 1 + obj 2")).toBeInTheDocument();
  });
});
