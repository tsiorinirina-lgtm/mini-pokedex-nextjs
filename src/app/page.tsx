"use client";

import { useEffect, useState } from "react";
import { fetchPokemon, type Pokemon } from "@/lib/pokeapi";
import {
  formatPokemonNumber,
  normalizePokemonNumberSearch,
  normalizeSearchTerm,
} from "@/lib/stringutils";
import { CollectionHeading } from "./components/collection-heading";
import {
  CollectionError,
  EmptyPokemonState,
  LoadingPokemonGrid,
} from "./components/collection-states";
import { PokedexFooter } from "./components/pokedex-footer";
import { PokedexHeader } from "./components/pokedex-header";
import {
  PokemonFilters,
  type PokemonFilterValues,
} from "./components/pokemon-filters";
import { PokemonGrid } from "./components/pokemon-grid";
import styles from "./page.module.css";

const EMPTY_FILTERS: PokemonFilterValues = {
  search: "",
  minHeight: "",
  maxHeight: "",
  minWeight: "",
  maxWeight: "",
};

export default function Home() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [filters, setFilters] =
    useState<PokemonFilterValues>(EMPTY_FILTERS);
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

  const normalizedSearch = normalizeSearchTerm(filters.search);
  const normalizedNumberSearch =
    normalizePokemonNumberSearch(normalizedSearch);
  const filteredPokemon = pokemon.filter((entry) => {
    const matchesName = entry.name.includes(normalizedSearch);
    const matchesNumber = formatPokemonNumber(entry.number).includes(
      normalizedNumberSearch,
    );
    const matchesHeight =
      (filters.minHeight === "" ||
        entry.heightCm >= Number(filters.minHeight)) &&
      (filters.maxHeight === "" ||
        entry.heightCm <= Number(filters.maxHeight));
    const matchesWeight =
      (filters.minWeight === "" ||
        entry.weightKg >= Number(filters.minWeight)) &&
      (filters.maxWeight === "" ||
        entry.weightKg <= Number(filters.maxWeight));

    return (matchesName || matchesNumber) && matchesHeight && matchesWeight;
  });

  function updateFilter(field: keyof PokemonFilterValues, value: string) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }));
  }

  return (
    <main className={styles.page}>
      <PokedexHeader />

      <section className={styles.collection} aria-labelledby="collection-title">
        <CollectionHeading
          isLoading={isLoading}
          error={error}
          resultCount={filteredPokemon.length}
        />

        <PokemonFilters
          filters={filters}
          onFilterChange={updateFilter}
        />

        {error ? (
          <CollectionError
            message={error}
            onRetry={() => setRetryCount((count) => count + 1)}
          />
        ) : isLoading ? (
          <LoadingPokemonGrid />
        ) : filteredPokemon.length > 0 ? (
          <PokemonGrid pokemon={filteredPokemon} />
        ) : (
          <EmptyPokemonState onClear={() => setFilters(EMPTY_FILTERS)} />
        )}
      </section>

      <PokedexFooter />
    </main>
  );
}
