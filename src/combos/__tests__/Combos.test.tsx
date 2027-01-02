import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { CardType } from "../../data/core/cardType";
import { CombosIndex } from "../../data/core/combo";
import { Rarity } from "../../data/core/rarity";
import { Show } from "../../data/core/show";
import Combos from "../Combos";

describe("Combos", () => {
  const type: CardType = "combo";
  const show: Show = "american dad";
  const rarity: Rarity = "common";
  const combos = new Map(
    [
      {
        name: "combo 1",

        type,
        show,

        recipes: [
          {
            character: {
              name: "char 11",
              rarity,

              id: "11",
            },
            object: {
              name: "obj 12",
              rarity,

              id: "12",
            },
          },
        ],

        id: "1",
        set: {
          id: "test",
          desc: "test set",
        },
      },
      {
        name: "combo 2",

        type,
        show,

        recipes: [
          {
            character: {
              name: "foo",
              rarity,

              id: "13",
            },
            object: {
              name: "bar",
              rarity,

              id: "14",
            },
          },
        ],

        id: "2",
        set: {
          id: "test",
          desc: "test set",
        },
      },
    ].map((combo) => [combo.id, combo]),
  ) satisfies CombosIndex;

  test("renders as expected given combos", () => {
    render(<Combos combos={combos} />);

    const combo1 = within(screen.getByRole("article", { name: "combo 1" }));
    expect(combo1.getByText("combo 1")).toBeInTheDocument();
    expect(combo1.getByText("type: combo")).toBeInTheDocument();
    expect(combo1.getByText("show: american dad")).toBeInTheDocument();
    expect(combo1.getByText("id: 1")).toBeInTheDocument();
    expect(combo1.getByText("set: test | test set")).toBeInTheDocument();
    expect(combo1.getByText("char 11 + obj 12")).toBeInTheDocument();

    const combo2 = within(screen.getByRole("article", { name: "combo 2" }));
    expect(combo2.getByText("combo 2")).toBeInTheDocument();
    expect(combo2.getByText("type: combo")).toBeInTheDocument();
    expect(combo2.getByText("show: american dad")).toBeInTheDocument();
    expect(combo2.getByText("id: 2")).toBeInTheDocument();
    expect(combo2.getByText("set: test | test set")).toBeInTheDocument();
    expect(combo2.getByText("foo + bar")).toBeInTheDocument();
  });

  test("renders as expected given no combos", () => {
    render(<Combos />);

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(2);
    expect(alerts[1]).toBeInTheDocument();
    expect(alerts[1]).toHaveTextContent(/loading/i);

    expect(screen.queryByText("id:")).not.toBeInTheDocument();
  });
});
