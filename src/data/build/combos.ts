import { mkdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Card } from "../core/card";
import { Combo, ComboParser, CombosIndex } from "../core/combo";
import { handleJson } from "../jsonUtils";
import { JsonObject } from "../types";
import { readCards } from "./cards";

async function main() {
  const combosSrc = resolve(process.argv[2]);
  const cardsSrc = resolve(process.argv[3]);
  const destDir = resolve(process.argv[4]);

  console.log(`combos src: ${combosSrc}`);
  console.log(`cards src: ${cardsSrc}`);
  console.log(`dest dir: ${destDir}`);

  const combos = await readCombos(combosSrc, cardsSrc);

  const writer = new CombosWriter(destDir, combos);

  await writer.writeRecipesByCombo();
  await writer.writeRecipesByCharacter();
  await writer.writeRecipesByObject();
}

async function readCombos(
  combosSrc: string,
  cardsSrc: string,
): Promise<CombosIndex> {
  const cardsIndex = await readCards(cardsSrc);

  const parser: ComboParser = new ComboParser(cardsIndex);
  const index: CombosIndex = new Map();

  const rawCombosData = JSON.parse(
    await readFile(combosSrc, "utf-8"),
  ) as JsonObject;

  handleJson(rawCombosData, {
    object: (obj) => {
      for (const [recipe, combo] of Object.entries(obj)) {
        handleJson(combo, {
          primative: (rawId) => {
            parser.addRecipe(
              index.getOrInsertComputed(parser.id(rawId), (key) =>
                parser.create(key),
              ),
              recipe,
            );
          },
        });
      }
    },
  });

  return index;
}

class CombosWriter {
  private characterCombosIndex?: Map<Card["id"], Map<Card["id"], Combo["id"]>>;
  private objectCombosIndex?: Map<Card["id"], Map<Card["id"], Combo["id"]>>;

  constructor(
    private readonly destDir: string,
    private readonly combos: CombosIndex,
  ) {
    console.log(`creating: ${destDir}`);
    mkdirSync(destDir, { recursive: true });
  }

  public async writeRecipesByCombo() {
    await this.write(
      "recipesByCombo.json",
      this.combos
        .entries()
        .map(([id, combo]) => [
          id,
          combo.recipes.map(
            (recipe) => `c::${recipe.character.id}~o::${recipe.object.id}`,
          ),
        ]),
    );
  }

  public async writeRecipesByCharacter() {
    this.reindex();

    if (this.characterCombosIndex) {
      await this.write(
        "recipesByCharacter.json",
        this.characterCombosIndex
          .entries()
          .map(([chaId, chaObjIndex]) => [
            chaId,
            Object.fromEntries(chaObjIndex.entries()),
          ]),
      );
    }
  }

  public async writeRecipesByObject() {
    this.reindex();

    if (this.objectCombosIndex) {
      await this.write(
        "recipesByObject.json",
        this.objectCombosIndex
          .entries()
          .map(([objId, objChaIndex]) => [
            objId,
            Object.fromEntries(objChaIndex.entries()),
          ]),
      );
    }
  }

  private async write(
    filename: string,
    entries: ReturnType<Map<string, object>["entries"]>,
  ) {
    const file = resolve(this.destDir, filename);

    const data = JSON.stringify(Object.fromEntries(entries), null, 2);

    console.log(`writing: ${file}`);
    await writeFile(file, data);
  }

  private reindex() {
    if (this.characterCombosIndex || this.objectCombosIndex) {
      return;
    }

    console.log("reindexing combos");

    this.characterCombosIndex = new Map();
    this.objectCombosIndex = new Map();

    for (const [_, combo] of this.combos) {
      const { id: comboId, ..._rest } = combo;

      for (const { character, object } of combo.recipes) {
        const characterObjectCombos =
          this.characterCombosIndex.getOrInsertComputed(
            character.id,
            () => new Map(),
          );
        characterObjectCombos.set(object.id, comboId);

        const objectCharacterCombos =
          this.objectCombosIndex.getOrInsertComputed(
            object.id,
            () => new Map(),
          );
        objectCharacterCombos.set(character.id, comboId);
      }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
