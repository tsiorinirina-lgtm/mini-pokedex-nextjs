export type PokemonSummary = {
  name: string;
  url: string;
};

export const POKEMON_TYPES = [
  "bug",
  "dark",
  "dragon",
  "electric",
  "fairy",
  "fighting",
  "fire",
  "flying",
  "ghost",
  "grass",
  "ground",
  "ice",
  "normal",
  "poison",
  "psychic",
  "rock",
  "steel",
  "water",
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

export type Pokemon = PokemonSummary & {
  number: number;
  types: PokemonType[];
};

type PokemonResponse = {
  results: PokemonSummary[];
};

type PokemonDetailsResponse = {
  types: { type?: { name?: string } }[];
};

const POKEMON_ENDPOINT = "https://pokeapi.co/api/v2/pokemon?limit=100";
export const OFFICIAL_ARTWORK =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function isPokemonType(value: string): value is PokemonType {
  return POKEMON_TYPES.some((type) => type === value);
}

function getPokemonNumber(url: string) {
  const id = Number(url.split("/").filter(Boolean).at(-1));
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function fetchPokemonTypes(
  pokemon: PokemonSummary,
  signal: AbortSignal,
): Promise<PokemonType[]> {
  const response = await fetch(pokemon.url, { signal });

  if (!response.ok) {
    throw new Error(
      `PokéAPI could not load ${pokemon.name}'s types (status ${response.status}).`,
    );
  }

  const data = (await response.json()) as PokemonDetailsResponse;

  if (!Array.isArray(data.types) || data.types.length === 0) {
    throw new Error(`PokéAPI returned no types for ${pokemon.name}.`);
  }

  return data.types.map((entry) => {
    const name = entry?.type?.name;

    if (!name || !isPokemonType(name)) {
      throw new Error(`PokéAPI returned an unsupported type for ${pokemon.name}.`);
    }

    return name;
  });
}

export async function fetchPokemon(signal: AbortSignal): Promise<Pokemon[]> {
  const response = await fetch(POKEMON_ENDPOINT, { signal });

  if (!response.ok) {
    throw new Error(`PokéAPI responded with status ${response.status}.`);
  }

  const data = (await response.json()) as PokemonResponse;

  if (!Array.isArray(data.results) || data.results.length !== 100) {
    throw new Error("PokéAPI returned an unexpected Pokémon list.");
  }

  const pokemon = data.results.map((entry) => {
    const number = getPokemonNumber(entry.url);

    if (!number || !entry.name) {
      throw new Error("PokéAPI returned incomplete Pokémon data.");
    }

    return { ...entry, number };
  });

  return Promise.all(
    pokemon.map(async (entry) => ({
      ...entry,
      types: await fetchPokemonTypes(entry, signal),
    })),
  );
}
