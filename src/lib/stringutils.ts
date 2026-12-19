export function formatPokemonName(name: string) {
  return name.replace(/-/g, " ");
}

export function formatPokemonNumber(number: number) {
  return number.toString().padStart(3, "0");
}

export function normalizeSearchTerm(value: string) {
  return value.trim().toLowerCase();
}

export function normalizePokemonNumberSearch(value: string) {
  return value.replace(/^#/, "");
}
