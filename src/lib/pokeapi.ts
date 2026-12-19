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
  heightCm: number;
  weightKg: number;
};

export type PokemonProfile = {
  number: number;
  name: string;
  officialArtwork: string;
  frontDefault: string | null;
  latestCry: string | null;
  types: PokemonType[];
  heightCm: number;
  weightKg: number;
  abilities: { name: string; isHidden: boolean }[];
  description: string | null;
  descriptionVersion: string | null;
  habitat: string | null;
};

type PokemonResponse = {
  results: PokemonSummary[];
};

type PokemonDetailsResponse = {
  height: number;
  weight: number;
  types: { type?: { name?: string } }[];
};

type PokemonProfileResponse = {
  id?: number;
  name?: string;
  height?: number;
  weight?: number;
  types?: { type?: { name?: string } }[];
  sprites?: {
    front_default?: string | null;
    other?: {
      "official-artwork"?: { front_default?: string | null };
    };
  };
  cries?: { latest?: string | null };
  abilities?: {
    ability?: { name?: string };
    is_hidden?: boolean;
  }[];
  species?: { url?: string };
};

type PokemonSpeciesResponse = {
  habitat?: { name?: string } | null;
  flavor_text_entries?: {
    flavor_text?: string;
    language?: { name?: string };
    version?: { name?: string };
  }[];
};

const POKEMON_ENDPOINT = "https://pokeapi.co/api/v2/pokemon?limit=100";
const POKEMON_DETAIL_ENDPOINT = "https://pokeapi.co/api/v2/pokemon";
export const OFFICIAL_ARTWORK =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function isPokemonType(value: string): value is PokemonType {
  return POKEMON_TYPES.some((type) => type === value);
}

function getPokemonNumber(url: string) {
  const id = Number(url.split("/").filter(Boolean).at(-1));
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function fetchPokemonDetails(
  pokemon: PokemonSummary,
  signal: AbortSignal,
): Promise<Pick<Pokemon, "types" | "heightCm" | "weightKg">> {
  const response = await fetch(pokemon.url, { signal });

  if (!response.ok) {
    throw new Error(
      `PokéAPI could not load ${pokemon.name}'s details (status ${response.status}).`,
    );
  }

  const data = (await response.json()) as PokemonDetailsResponse;

  if (!Array.isArray(data.types) || data.types.length === 0) {
    throw new Error(`PokéAPI returned no types for ${pokemon.name}.`);
  }

  if (
    !Number.isFinite(data.height) ||
    data.height <= 0 ||
    !Number.isFinite(data.weight) ||
    data.weight <= 0
  ) {
    throw new Error(`PokéAPI returned invalid measurements for ${pokemon.name}.`);
  }

  const types = data.types.map((entry) => {
    const name = entry?.type?.name;

    if (!name || !isPokemonType(name)) {
      throw new Error(`PokéAPI returned an unsupported type for ${pokemon.name}.`);
    }

    return name;
  });

  return {
    types,
    heightCm: data.height * 10,
    weightKg: data.weight / 10,
  };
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
      ...(await fetchPokemonDetails(entry, signal)),
    })),
  );
}

export async function fetchPokemonProfile(
  number: number,
): Promise<PokemonProfile | null> {
  if (!Number.isSafeInteger(number) || number <= 0) {
    return null;
  }

  const response = await fetch(`${POKEMON_DETAIL_ENDPOINT}/${number}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`PokéAPI responded with status ${response.status}.`);
  }

  const data = (await response.json()) as PokemonProfileResponse;

  if (
    data.id !== number ||
    !data.name ||
    !Array.isArray(data.types) ||
    data.types.length === 0 ||
    !Array.isArray(data.abilities) ||
    !data.species?.url
  ) {
    throw new Error("PokéAPI returned incomplete Pokémon details.");
  }

  if (
    !Number.isFinite(data.height) ||
    !data.height ||
    !Number.isFinite(data.weight) ||
    !data.weight
  ) {
    throw new Error("PokéAPI returned invalid Pokémon measurements.");
  }

  const types = data.types.map((entry) => {
    const name = entry?.type?.name;

    if (!name || !isPokemonType(name)) {
      throw new Error(`PokéAPI returned an unsupported type for ${data.name}.`);
    }

    return name;
  });

  const abilities = data.abilities.map((entry) => {
    const name = entry?.ability?.name;

    if (!name || typeof entry.is_hidden !== "boolean") {
      throw new Error(`PokéAPI returned an invalid ability for ${data.name}.`);
    }

    return { name, isHidden: entry.is_hidden };
  });

  const speciesResponse = await fetch(data.species.url);

  if (!speciesResponse.ok) {
    throw new Error(
      `PokéAPI could not load ${data.name}'s species (status ${speciesResponse.status}).`,
    );
  }

  const species = (await speciesResponse.json()) as PokemonSpeciesResponse;
  const latestEnglishEntry = Array.isArray(species.flavor_text_entries)
    ? species.flavor_text_entries
        .filter(
          (entry) =>
            entry?.language?.name === "en" && Boolean(entry.flavor_text),
        )
        .at(-1)
    : undefined;
  const description =
    latestEnglishEntry?.flavor_text
      ?.replace(/[\n\f\r]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || null;

  return {
    number: data.id,
    name: data.name,
    officialArtwork:
      data.sprites?.other?.["official-artwork"]?.front_default ??
      `${OFFICIAL_ARTWORK}/${data.id}.png`,
    frontDefault: data.sprites?.front_default ?? null,
    latestCry: data.cries?.latest ?? null,
    types,
    heightCm: data.height * 10,
    weightKg: data.weight / 10,
    abilities,
    description,
    descriptionVersion: latestEnglishEntry?.version?.name ?? null,
    habitat: species.habitat?.name ?? null,
  };
}
