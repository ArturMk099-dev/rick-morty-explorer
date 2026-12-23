import { useEffect, useState, useRef } from "react";
import type { Character, CharactersCache } from "../types";
import { replace, useSearchParams } from "react-router-dom";
import { loadFilterOptions } from "../api/filters";
import CharacterCard from "../components/CharacterCard";
import Pagination from "../components/Pagination";
import CharacterFilters from "../components/CharacterFilters";
import { parseCharacterSort, sortCharacters } from "../utils/characterSort";
import loadAllCharacters from "../api/characters";
function CharacterListPage() {
  const pageTitle = "Rick & Morty Explorer";
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("name") ?? "",
  );
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldownMessage, setCooldownMessage] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const pageFormUrl = Number(searchParams.get("page") ?? "1");
  const initialPage =
    Number.isInteger(pageFormUrl) && pageFormUrl > 0 ? pageFormUrl : 1;
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [nextRequestAt, setNextRequestAt] = useState(0);
  const [statusOption, setStatusOptions] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState(
    (searchParams.get("status") ?? "").toLowerCase(),
  );
  const [genderOptions, setGenderOptions] = useState<string[]>([]);
  const [appliedParams, setAppliedParams] = useState(searchParams);
  const [selectedGender, setSelectedGender] = useState(
    (searchParams.get("gender") ?? "").toLowerCase(),
  );
  const [selectedSort, setSelectedSort] = useState(
    parseCharacterSort(searchParams.get("sort")),
  );
  const hasPendingFilters =
    searchQuery.trim() !== (appliedParams.get("name") ?? "").trim() ||
    selectedStatus !== (appliedParams.get("status") ?? "").toLowerCase() ||
    selectedGender !== (appliedParams.get("gender") ?? "").toLowerCase() ||
    selectedSort !== parseCharacterSort(appliedParams.get("sort"));
  const [retryCount, setRetryCount] = useState(0);
  const [hasRequestError, setHasRequesterror] = useState(false);
  const [filtersError, setFiltersError] = useState("");
  const [filtersRetryCount, setFiltersRetryCount] = useState(0);
  const charactersCacheRef = useRef<CharactersCache | null>(null);
  function createParams(PageNumber: number) {
    const params = new URLSearchParams({
      name: searchQuery.trim(),
      page: String(PageNumber),
      sort: selectedSort,
    });
    if (selectedStatus !== "") {
      params.set("status", selectedStatus);
    }
    if (selectedGender !== "") {
      params.set("gender", selectedGender);
    }
    return params;
  }
  function applyParams(params: URLSearchParams) {
    if (isLoading) return;
    const now = Date.now();
    if (now < nextRequestAt) {
      const seconds = Math.ceil((nextRequestAt - now) / 1000);
      setCooldownMessage(`Please wait ${seconds} seconds before trying again.`);
      return;
    }
    if (params.toString() === searchParams.toString()) {
      setRetryCount((previous) => previous + 1);
      return;
    }
    setSearchParams(params);
  }
  useEffect(() => {
    if (cooldownMessage === "") return;
    const remainingTime = Math.max(nextRequestAt - Date.now(), 0);
    const timerId = window.setTimeout(() => {
      setCooldownMessage("");
    }, remainingTime);
    return () => window.clearTimeout(timerId);
  }, [cooldownMessage, nextRequestAt]);
  useEffect(() => {
    const controller = new AbortController();
    async function loadOptions() {
      setFiltersError("");
      try {
        const options = await loadFilterOptions(controller.signal);
        if (controller.signal.aborted) return;
        setStatusOptions((previous) => [
          ...new Set([...previous, ...options.statuses]),
        ]);
        setGenderOptions((previous) => [
          ...new Set([...previous, ...options.genders]),
        ]);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setFiltersError("Could not load filters. Please try again.");
      }
    }
    loadOptions();
    return () => controller.abort();
  }, [filtersRetryCount]);
  useEffect(() => {
    const controller = new AbortController();
    const urlName = (searchParams.get("name") ?? "").trim();
    const urlStatus = (searchParams.get("status") ?? "").toLowerCase();
    const urlGender = (searchParams.get("gender") ?? "").toLowerCase();
    const urlSort = parseCharacterSort(searchParams.get("sort"));
    const params = new URLSearchParams({
      name: urlName,
      page: String(initialPage),
      sort: urlSort,
    });
    if (urlStatus !== "") params.set("status", urlStatus);
    if (urlGender !== "") params.set("gender", urlGender);
    const apiParams = new URLSearchParams(params);
    apiParams.delete("sort");
    apiParams.delete("page");
    const cacheKey = apiParams.toString();
    setSearchQuery(urlName);
    setSelectedStatus(urlStatus);
    setSelectedGender(urlGender);
    setSelectedSort(urlSort);
    async function loadCharacters() {
      setNextRequestAt(Date.now() + 2000);
      setHasSearched(true);
      setIsLoading(true);
      setErrorMessage("");
      setCooldownMessage("");
      setHasRequesterror(false);
      setCharacters([]);
      setTotalPages(0);
      try {
        const cached = charactersCacheRef.current;
        const canUseCache =
          cached !== null &&
          cached.key === cacheKey &&
          retryCount === cached.retryCount;
        const allCharacters =
          canUseCache === true
            ? cached.characters
            : await loadAllCharacters(apiParams, controller.signal);
        if (controller.signal.aborted) return;
        charactersCacheRef.current = {
          key: cacheKey,
          characters: allCharacters,
          retryCount: retryCount,
        };
        const sortedCharacters = sortCharacters(allCharacters, urlSort);
        const availablePages = Math.ceil(allCharacters.length / 20);
        const safePage = Math.max(Math.min(initialPage, availablePages), 1);
        params.set("page", safePage.toString());
        if (searchParams.get("page") !== safePage.toString()) {
          setSearchParams(params, { replace: true });
        }
        const startIndex = (safePage - 1) * 20;
        setCharacters(sortedCharacters.slice(startIndex, startIndex + 20));
        const receivedStatuses = allCharacters.map(
          (character) => character.status,
        );
        setStatusOptions((previousOptions) => [
          ...new Set([...previousOptions, ...receivedStatuses]),
        ]);
        const receivedGenders = allCharacters.map(
          (character) => character.gender,
        );
        setGenderOptions((previousOptions) => [
          ...new Set([...previousOptions, ...receivedGenders]),
        ]);
        setTotalPages(availablePages);
        setPage(safePage);
        setAppliedParams(params);
      } catch (error) {
        if (controller.signal.aborted) return;
        setHasRequesterror(true);
        console.error(error);
        setNextRequestAt(Date.now() + 30000);
        setErrorMessage("Could not load characters. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }
    loadCharacters();
    return () => controller.abort();
  }, [searchParams, initialPage, retryCount]);
  return (
    <main>
      <h1>{pageTitle}</h1>
      <p>Explore characters from the Rick and Morty universe.</p>
      <CharacterFilters
        searchQuery={searchQuery}
        selectedStatus={selectedStatus}
        selectedGender={selectedGender}
        statusOptions={statusOption}
        genderOptions={genderOptions}
        isLoading={isLoading}
        onSearchChange={setSearchQuery}
        onStatusChange={setSelectedStatus}
        onGenderChange={setSelectedGender}
        onApply={() => applyParams(createParams(1))}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
      />
      {filtersError && (
        <div>
          <p role="alert">{filtersError}</p>
          <button
            type="button"
            className="details-retry"
            onClick={() => setFiltersRetryCount((previous) => previous + 1)}
          >
            Retry filters
          </button>
        </div>
      )}
      {isLoading && <p>Loading characters...</p>}
      {cooldownMessage && <p role="status">{cooldownMessage}</p>}
      {errorMessage && (
        <div>
          <p role="alert">{errorMessage}</p>
          {hasRequestError && (
            <button
              type="button"
              className="details-retry"
              disabled={isLoading}
              onClick={() => applyParams(searchParams)}
            >
              Try again
            </button>
          )}
        </div>
      )}

      {hasSearched &&
        !isLoading &&
        !errorMessage &&
        characters.length === 0 && <p> No characters found.</p>}
      <Pagination
        page={page}
        totalPages={totalPages}
        disabled={isLoading || hasPendingFilters}
        onPageChange={(nextPage) => applyParams(createParams(nextPage))}
      />
      <ul className="character-grid">
        {characters.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            to={`/characters/${character.id}?${appliedParams.toString()}`}
          />
        ))}
      </ul>
    </main>
  );
}
export default CharacterListPage;
