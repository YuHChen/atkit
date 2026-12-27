import { mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Card } from "../core/card";
import { Combo, CombosIndex } from "../core/combo";

async function main() {
  const src = resolve(process.argv[2]);
  const destDir = resolve(process.argv[3]);

  console.log(`src: ${src}`);
  console.log(`dest dir: ${destDir}`);

  const combos = readCombos(src);

  const writer = new CombosWriter(destDir, combos);

  await writer.writeRecipesByCombo();
  await writer.writeRecipesByCharacter();
  await writer.writeRecipesByObject();
}

function readCombos(_src: string): CombosIndex {
  return new Map([
    [
      "com1",
      {
        name: "com 1",

        type: "combo",
        show: "american dad",

        recipes: [
          {
            character: {
              name: "cha 1",
              rarity: "common",

              id: "cha1",
            },
            object: {
              name: "obj 1",
              rarity: "common",

              id: "obj1",
            },
          },
          {
            character: {
              name: "cha 1",
              rarity: "common",

              id: "cha1",
            },
            object: {
              name: "obj 2",
              rarity: "rare",

              id: "obj2",
            },
          },
        ],

        id: "com1",
        set: {
          id: "1001",
          desc: "combos",
        },
      },
    ],
  ]);
}

class CombosWriter {
  private characterCombosIndex?: Map<
    Card["id"],
    Map<Card["id"], Omit<Combo, "recipes">>
  >;
  private objectCombosIndex?: Map<
    Card["id"],
    Map<Card["id"], Omit<Combo, "recipes">>
  >;

  constructor(
    private readonly destDir: string,
    private readonly combos: CombosIndex,
  ) {
    console.log(`creating: ${destDir}`);
    mkdirSync(destDir, { recursive: true });
  }

  public async writeRecipesByCombo() {
    await this.write("recipesByCombo.json", this.combos.entries());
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
      const { recipes: _recipes, ...comboFacade } = combo;

      for (const { character, object } of combo.recipes) {
        const characterObjectCombos =
          this.characterCombosIndex.getOrInsertComputed(
            character.id,
            () => new Map(),
          );
        characterObjectCombos.set(object.id, comboFacade);

        const objectCharacterCombos =
          this.objectCombosIndex.getOrInsertComputed(
            object.id,
            () => new Map(),
          );
        objectCharacterCombos.set(character.id, comboFacade);
      }
    }
  }
}

await main();
