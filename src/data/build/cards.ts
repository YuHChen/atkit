import { mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { CardsIndex } from "../core/card";
import { CardType } from "../core/cardType";

async function main() {
  const src = resolve(process.argv[2]);
  const destDir = resolve(process.argv[3]);

  console.log(`src: ${src}`);
  console.log(`dest dir: ${destDir}`);

  const cards = readCards(src);

  const writer = new CardsWriter(destDir, cards);

  await writer.writeByType("characters.json", "character");
  await writer.writeByType("objects.json", "object");
  await writer.writeByType("combos.json", "combo");

  await writer.writeByType("powerCards.json", "power");

  await writer.writeByType("heroes.json", "hero");
};

function readCards(_src: string): CardsIndex {
  return new Map([
    [
      "cha1",
      {
        name: "cha 1",
        rarity: "common",

        type: "character",
        show: "american dad",

        id: "cha1",
        set: {
          id: "1",
          desc: "characters and objects",
        },
      },
    ],
    [
      "obj1",
      {
        name: "obj 1",
        rarity: "common",

        type: "object",
        show: "american dad",

        id: "obj1",
        set: {
          id: "1",
          desc: "characters and objects",
        },
      },
    ],
    [
      "com1",
      {
        name: "com 1",
        rarity: "common",

        type: "combo",
        show: "american dad",

        id: "com1",
        set: {
          id: "1001",
          desc: "combos",
        },
      },
    ],
    [
      "pow1",
      {
        name: "pow 1",
        rarity: "common",

        type: "power",
        show: "american dad",

        id: "pow1",
        set: {
          id: "3001",
          desc: "power cards",
        },
      },
    ],
    [
      "her1",
      {
        name: "her 1",
        rarity: "common",

        type: "hero",
        show: "american dad",

        id: "her1",
        set: {
          id: "5000",
          desc: "heroes",
        },
      },
    ],
  ]);
}

class CardsWriter {
  constructor(
    private readonly destDir: string,
    private readonly cards: CardsIndex,
  ) {
    console.log(`creating: ${destDir}`);
    mkdirSync(destDir, { recursive: true });
  }

  public async writeByType(filename: string, cardType: CardType) {
    const file = resolve(this.destDir, filename);

    const data = JSON.stringify(
      Object.fromEntries(
        this.cards.entries().filter(([_, card]) =>
          card.type === cardType
        ),
      ),
      null,
      2,
    );

    console.log(`writing: ${file}`);
    await writeFile(file, data);
  }
}

await main();
