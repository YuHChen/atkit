import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { CardsIndex } from "../../data/core/card";
import Cards from "../Cards";

describe("Cards", () => {
  const cards = CardsIndex.empty()
    .add({
      name: "obj 1",
      rarity: "common",

      type: "object",
      show: "family guy",

      id: "1",
      set: {
        id: "set 1",
        desc: "test set",
      },
    })
    .add({
      name: "char 1",
      rarity: "rare",

      type: "character",
      show: "american dad",

      id: "2",
      set: {
        id: "set 2",
        desc: "test set",
      },
    });

  test("renders as expected given cards", () => {
    render(<Cards cards={cards} />);

    const objCard = within(screen.getByRole("article", { name: "obj 1" }));
    expect(objCard.getByText("obj 1")).toBeInTheDocument();
    expect(objCard.getByText("rarity: common")).toBeInTheDocument();
    expect(objCard.getByText("type: object")).toBeInTheDocument();
    expect(objCard.getByText("show: family guy")).toBeInTheDocument();
    expect(objCard.getByText("id: 1")).toBeInTheDocument();
    expect(objCard.getByText("set: set 1 | test set")).toBeInTheDocument();

    const charCard = within(screen.getByRole("article", { name: "char 1" }));
    expect(charCard.getByText("char 1")).toBeInTheDocument();
    expect(charCard.getByText("rarity: rare")).toBeInTheDocument();
    expect(charCard.getByText("type: character")).toBeInTheDocument();
    expect(charCard.getByText("show: american dad")).toBeInTheDocument();
    expect(charCard.getByText("id: 2")).toBeInTheDocument();
    expect(charCard.getByText("set: set 2 | test set")).toBeInTheDocument();
  });

  test("renders as expected given no cards", () => {
    render(<Cards />);

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(2);
    expect(alerts[1]).toBeInTheDocument();
    expect(alerts[1]).toHaveTextContent(/loading/i);

    expect(screen.queryByText("type:")).not.toBeInTheDocument();
  });
});
