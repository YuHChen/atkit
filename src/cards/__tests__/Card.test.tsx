import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import Card from "../Card";

describe("Card", () => {
  test("renders as expected given minimal props", () => {
    render(
      <Card
        name="test"
        rarity="common"

        type="character"
        show="family guy"

        id="1"
        set={{
          id: "set 1",
          desc: "test set",
        }}
      />,
    );
    const card = within(screen.getByRole("article", { name: "test" }));

    expect(card.getByText("test")).toBeInTheDocument();
    expect(card.getByText("rarity: common")).toBeInTheDocument();
    expect(card.getByText("type: character")).toBeInTheDocument();
    expect(card.getByText("show: family guy")).toBeInTheDocument();
    expect(card.getByText("id: 1")).toBeInTheDocument();
    expect(card.getByText("set: set 1 | test set")).toBeInTheDocument();
  });

  test("renders as expected given maximal props", () => {
    render(
      <Card
        name="test"
        rarity="common"
        traits={["animal", "vehicle"]}

        attack="1"
        health="2"

        skills={[
          {
            name: "bodyguard",
            value: "3",
          },
          {
            name: "heal",
            value: "4",
            modifier: "animal",
          },
        ]}

        type="character"
        show="family guy"

        id="1"
        set={{
          id: "set 1",
          desc: "test set",
        }}

        character="fg_test"

        comboId="combo 1"

        commander="0"
        defenseId="defense 1"

        linkedId="link 1"
        hidden="0"
      />,
    );
    const card = within(screen.getByRole("article", { name: "test" }));

    expect(card.getByText("test")).toBeInTheDocument();
    expect(card.getByText("rarity: common")).toBeInTheDocument();
    expect(card.getByText("traits: animal, vehicle")).toBeInTheDocument();
    expect(card.getByText("attack: 1")).toBeInTheDocument();
    expect(card.getByText("health: 2")).toBeInTheDocument();
    expect(card.getByText("bodyguard: 3")).toBeInTheDocument();
    expect(card.getByText("heal: 4 (animal)")).toBeInTheDocument();
    expect(card.getByText("type: character")).toBeInTheDocument();
    expect(card.getByText("show: family guy")).toBeInTheDocument();
    expect(card.getByText("id: 1")).toBeInTheDocument();
    expect(card.getByText("set: set 1 | test set")).toBeInTheDocument();
    expect(card.getByText("character: fg_test")).toBeInTheDocument();
    expect(card.getByText("combo id: combo 1")).toBeInTheDocument();
    expect(card.getByText("commander: 0")).toBeInTheDocument();
    expect(card.getByText("defense id: defense 1")).toBeInTheDocument();
    expect(card.getByText("linked id: link 1")).toBeInTheDocument();
    expect(card.getByText("hidden: 0")).toBeInTheDocument();
  });
});
