import type { CharactersResponse } from "../types";

async function loadCharacterPage(params: URLSearchParams, signal: AbortSignal) {
  const response = await fetch(
    `https://rickandmortyapi.com/api/character?${params}`,
    { signal: signal },
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Request failed:${response.status}`);
  }
  const result: CharactersResponse = await response.json();
  return result;
}
async function loadAllCharacters(params: URLSearchParams, signal: AbortSignal) {
  const pageParams = new URLSearchParams(params);
  pageParams.set("page", "1");

  const resp = await loadCharacterPage(pageParams, signal);
  if (resp === null) {
    return [];
  }
  const allCharacters = [...resp.results];
  for (let i = 2; i <= resp.info.pages; i++) {
    pageParams.set("page", String(i));
    const nextPage = await loadCharacterPage(pageParams, signal);
    if (nextPage === null) {
      throw new Error("error");
    }
    allCharacters.push(...nextPage.results);
  }
  return allCharacters;
}

export default loadAllCharacters;
