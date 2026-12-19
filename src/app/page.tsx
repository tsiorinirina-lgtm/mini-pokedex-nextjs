"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  fetchPokemon,
  OFFICIAL_ARTWORK,
  type Pokemon,
} from "@/lib/pokeapi";
import {
  formatPokemonName,
  formatPokemonNumber,
  normalizePokemonNumberSearch,
  normalizeSearchTerm,
} from "@/lib/stringutils";
import styles from "./page.module.css";

export default function Home() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [minHeight, setMinHeight] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [minWeight, setMinWeight] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPokemon() {
      setIsLoading(true);
      setError(null);

      try {
        setPokemon(await fetchPokemon(controller.signal));
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") {
          return;
        }

        setError(
          cause instanceof Error
            ? cause.message
            : "Something went wrong while loading the Pokédex.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadPokemon();

    return () => controller.abort();
  }, [retryCount]);

  const normalizedSearch = normalizeSearchTerm(search);
  const normalizedNumberSearch =
    normalizePokemonNumberSearch(normalizedSearch);
  const filteredPokemon = pokemon.filter((entry) => {
    const matchesName = entry.name.includes(normalizedSearch);
    const matchesNumber = formatPokemonNumber(entry.number).includes(
      normalizedNumberSearch,
    );
    const matchesHeight =
      (minHeight === "" || entry.heightCm >= Number(minHeight)) &&
      (maxHeight === "" || entry.heightCm <= Number(maxHeight));
    const matchesWeight =
      (minWeight === "" || entry.weightKg >= Number(minWeight)) &&
      (maxWeight === "" || entry.weightKg <= Number(maxWeight));

    return (matchesName || matchesNumber) && matchesHeight && matchesWeight;
  });

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="#" aria-label="Pokédex home">
          <img src="/favicon.png" alt="Pokédex" width="24" height="24" />
          POKÉDEX
        </a>
        <span className={styles.topbarNote}>
          <span className={styles.statusDot} />
          THE ORIGINAL 100
        </span>
      </header>

      <section className={styles.collection} aria-labelledby="collection-title">
        <div className={styles.collectionHeading}>
          <div>
            <p className={styles.eyebrow}>THE KANTO COLLECTION</p>
            <h2 id="collection-title">Find your Pokémon</h2>
          </div>
          <p className={styles.collectionCount} aria-live="polite">
            {isLoading
              ? "Loading the collection…"
              : error
                ? "Collection unavailable"
                : filteredPokemon.length>1 ? `${filteredPokemon.length} Pokémons`: `${filteredPokemon.length} Pokémon`}
          </p>
        </div>

        <div className={styles.searchToolbar}>
          <label className={styles.searchBox}>
            <svg
              aria-hidden="true"
              className={styles.searchIcon}
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.3 4.3" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or number"
              aria-label="Search Pokémon by name or number"
            />
          </label>

          <div className={styles.measurementFilters}>
            <fieldset className={styles.rangeFilter}>
              <legend>Height <span>(cm)</span></legend>
              <div className={styles.rangeInputs}>
                <label className={styles.rangeField}>
                  Min
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={minHeight}
                    onChange={(event) => setMinHeight(event.target.value)}
                    aria-label="Minimum height in centimeters"
                  />
                </label>
                <label className={styles.rangeField}>
                  Max
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={maxHeight}
                    onChange={(event) => setMaxHeight(event.target.value)}
                    aria-label="Maximum height in centimeters"
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className={styles.rangeFilter}>
              <legend>Weight <span>(kg)</span></legend>
              <div className={styles.rangeInputs}>
                <label className={styles.rangeField}>
                  Min
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={minWeight}
                    onChange={(event) => setMinWeight(event.target.value)}
                    aria-label="Minimum weight in kilograms"
                  />
                </label>
                <label className={styles.rangeField}>
                  Max
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={maxWeight}
                    onChange={(event) => setMaxWeight(event.target.value)}
                    aria-label="Maximum weight in kilograms"
                  />
                </label>
              </div>
            </fieldset>
          </div>
        </div>

        {error ? (
          <div className={styles.messagePanel} role="alert">
            <span className={styles.messageIcon} aria-hidden="true">
              !
            </span>
            <div>
              <h3>Couldn’t load the collection</h3>
              <p>{error} Check your connection and try again.</p>
            </div>
            <button
              className={styles.retryButton}
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <div className={styles.grid} aria-label="Loading Pokémon">
            {Array.from({ length: 12 }, (_, index) => (
              <div
                className={styles.skeletonCard}
                key={index}
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : filteredPokemon.length > 0 ? (
          <div className={styles.grid}>
            {filteredPokemon.map((entry) => (
              <article className={styles.card} key={entry.number}>
                <div className={styles.cardTop}>
                  <span className={styles.cardLabel}>POKÉMON</span>
                  <span className={styles.cardNumber}>
                    #{formatPokemonNumber(entry.number)}
                  </span>
                </div>
                <div className={styles.artwork}>
                  <div className={styles.artworkHalo} />
                  <Image
                    src={`${OFFICIAL_ARTWORK}/${entry.number}.png`}
                    alt={`${formatPokemonName(entry.name)}, number ${entry.number}`}
                    width={220}
                    height={220}
                    unoptimized
                    preload={entry.number <= 8}
                  />
                </div>
                <div className={styles.cardBottom}>
                  <h3>{formatPokemonName(entry.name)}</h3>
                  <p className={styles.cardMeasurements}>
                    Height: {entry.heightCm} cm · Weight:{" "}
                    {entry.weightKg.toFixed(1)} kg
                  </p>
                  <div
                    className={styles.typeBadges}
                    role="group"
                    aria-label={`${formatPokemonName(entry.name)} types`}
                  >
                    {entry.types.map((type) => (
                      <span className={styles.typeBadge} key={type}>
                        <Image
                          src={`/${type}.svg`}
                          alt=""
                          width={18}
                          height={18}
                        />
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">
              ?
            </span>
            <h3>No Pokémon found</h3>
            <p>Adjust your search, height, or weight filters.</p>
            <button
              className={styles.clearButton}
              onClick={() => {
                setSearch("");
                setMinHeight("");
                setMaxHeight("");
                setMinWeight("");
                setMaxWeight("");
              }}
              type="button"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <footer className={styles.footer}>
        <span>Made for curious trainers, everywhere.</span>
        <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
          Data from PokéAPI <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </main>
  );
}
