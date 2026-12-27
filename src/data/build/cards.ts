import { mkdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CardsIndex, parseCard } from "../core/card";
import { CardType } from "../core/cardType";
import { handleJson } from "../jsonUtils";
import { JsonObject } from "../types";

async function main() {
  const src = resolve(process.argv[2]);
  const destDir = resolve(process.argv[3]);

  console.log(`src: ${src}`);
  console.log(`dest dir: ${destDir}`);

  const cards = await readCards(src);

  const writer = new CardsWriter(destDir, cards);

  await writer.writeByType("characters.json", "character");
  await writer.writeByType("objects.json", "object");
  await writer.writeByType("combos.json", "combo");

  await writer.writeByType("powerCards.json", "power");

  await writer.writeByType("heroes.json", "hero");
}

export async function readCards(src: string): Promise<CardsIndex> {
  const rawData = JSON.parse(await readFile(src, "utf-8")) as JsonObject;

  const index: CardsIndex = new Map();

  handleJson(rawData, {
    object: (obj) =>
      handleJson(Object.values(obj), {
        array: (cardData) =>
          cardData.forEach((cardDatum) =>
            handleJson(cardDatum, {
              object: (card) => {
                const parsedCard = parseCard(card);
                index.set(parsedCard.id, parsedCard);
              },
            }),
          ),
      }),
  });

  return index;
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
        this.cards.entries().filter(([_, card]) => card.type === cardType),
      ),
      null,
      2,
    );

    console.log(`writing: ${file}`);
    await writeFile(file, data);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
