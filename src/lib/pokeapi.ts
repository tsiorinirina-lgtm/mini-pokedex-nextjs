export type PokemonSummary = {
  name: string;
  url: string;
};

export type Pokemon = PokemonSummary & {
  number: number;
};

type PokemonResponse = {
  results: PokemonSummary[];
};

const POKEMON_ENDPOINT = "https://pokeapi.co/api/v2/pokemon?limit=100";
export const OFFICIAL_ARTWORK =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function getPokemonNumber(url: string) {
  const id = Number(url.split("/").filter(Boolean).at(-1));
  return Number.isInteger(id) && id > 0 ? id : null;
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

  return data.results.map((entry) => {
    const number = getPokemonNumber(entry.url);

    if (!number || !entry.name) {
      throw new Error("PokéAPI returned incomplete Pokémon data.");
    }

    return { ...entry, number };
  });
}
