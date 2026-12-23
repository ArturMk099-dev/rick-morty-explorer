import type { CharacterSort, Character } from "../types";

export function parseCharacterSort(value: string | null): CharacterSort {
  if (
    value === "id-asc" ||
    value === "id-desc" ||
    value === "name-asc" ||
    value === "name-desc"
  )
    return value;

  return "id-asc";
}
export function sortCharacters(
  characters: Character[],
  sort: CharacterSort,
): Character[] {
  const sortedCharacters = [...characters];

  if (sort === "id-asc") sortedCharacters.sort((a, b) => a.id - b.id);
  if (sort === "id-desc") sortedCharacters.sort((a, b) => b.id - a.id);
  if (sort === "name-asc")
    sortedCharacters.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "name-desc")
    sortedCharacters.sort((a, b) => b.name.localeCompare(a.name));
  return sortedCharacters;
}
