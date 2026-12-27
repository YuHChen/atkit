import path from "node:path";
import { CombosIndex } from "../core/combo";

(function main() {
  const src = path.resolve(process.argv[2]);
  const destDir = path.resolve(process.argv[3]);

  console.log(`src: ${src}`);
  console.log(`dest dir: ${destDir}`);

  const combos = readCombos(src);

  writeRecipesByCombo(combos);
  writeRecipesByCharacter(combos);
  writeRecipesByObject(combos);
})();

function readCombos(_src: string): CombosIndex {
  return new Map();
}

function writeRecipesByCombo(_combos: CombosIndex) {
  console.log("writing recipes by combo");
}

function writeRecipesByCharacter(_combos: CombosIndex) {
  console.log("writing recipes by character");
}

function writeRecipesByObject(_combos: CombosIndex) {
  console.log("writing recipes by object");
}
