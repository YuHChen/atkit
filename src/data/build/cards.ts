import path from "node:path";
import { CardsIndex } from "../core/card";

(function main() {
  const src = path.resolve(process.argv[2]);
  const destDir = path.resolve(process.argv[3]);

  console.log(`src: ${src}`);
  console.log(`dest dir: ${destDir}`);

  const cards = readCards(src);

  writeCharacters(cards);
  writeObjects(cards);
  writeCombos(cards);

  writePowerCards(cards);

  writeHeroes(cards);
})();

function readCards(_src: string): CardsIndex {
  return new Map();
}

function writeCharacters(_cards: CardsIndex) {
  console.log("writing characters");
}

function writeObjects(_cards: CardsIndex) {
  console.log("writing objects");
}

function writeCombos(_cards: CardsIndex) {
  console.log("writing combos");
}

function writePowerCards(_cards: CardsIndex) {
  console.log("writing power cards");
}

function writeHeroes(_cards: CardsIndex) {
  console.log("writing heroes");
}
