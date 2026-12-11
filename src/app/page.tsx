"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./page.module.css";

type PokemonSummary = {
  name: string;
  url: string;
};

type Pokemon = PokemonSummary & {
  number: number;
};

type PokemonResponse = {
  results: PokemonSummary[];
};

const POKEMON_ENDPOINT = "https://pokeapi.co/api/v2/pokemon?limit=100";
const OFFICIAL_ARTWORK =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function getPokemonNumber(url: string) {
  const id = Number(url.split("/").filter(Boolean).at(-1));
  return Number.isInteger(id) && id > 0 ? id : null;
}

function formatPokemonName(name: string) {
  return name.replace(/-/g, " ");
}

export default function Home() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPokemon() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(POKEMON_ENDPOINT, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`PokéAPI responded with status ${response.status}.`);
        }

        const data = (await response.json()) as PokemonResponse;

        if (!Array.isArray(data.results) || data.results.length !== 100) {
          throw new Error("PokéAPI returned an unexpected Pokémon list.");
        }

        const entries = data.results.map((entry) => {
          const number = getPokemonNumber(entry.url);

          if (!number || !entry.name) {
            throw new Error("PokéAPI returned incomplete Pokémon data.");
          }

          return { ...entry, number };
        });

        setPokemon(entries);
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

  const normalizedSearch = search.trim().toLowerCase();
  const filteredPokemon = pokemon.filter((entry) => {
    const matchesName = entry.name.includes(normalizedSearch);
    const matchesNumber = entry.number
      .toString()
      .padStart(3, "0")
      .includes(normalizedSearch.replace(/^#/, ""));

    return matchesName || matchesNumber;
  });

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="#" aria-label="Pokédex home">
          <span className={styles.brandMark} aria-hidden="true">
            <span />
          </span>
          <span>POKÉDEX</span>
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
                : `${filteredPokemon.length} Pokémon`}
          </p>
        </div>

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
                    #{entry.number.toString().padStart(3, "0")}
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
                    priority={entry.number <= 8}
                  />
                </div>
                <div className={styles.cardBottom}>
                  <h3>{formatPokemonName(entry.name)}</h3>
                  <span className={styles.cardArrow} aria-hidden="true">
                    ↗
                  </span>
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
            <p>Try another name or Pokédex number.</p>
            <button
              className={styles.clearButton}
              onClick={() => setSearch("")}
              type="button"
            >
              Clear search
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
