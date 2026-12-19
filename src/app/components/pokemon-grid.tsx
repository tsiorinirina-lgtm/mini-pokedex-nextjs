import type { Pokemon } from "@/lib/pokeapi";
import { Card } from "./card";
import styles from "../page.module.css";

export function PokemonGrid({ pokemon }: { pokemon: Pokemon[] }) {
  return (
    <div className={styles.grid}>
      {pokemon.map((entry) => (
        <Card key={entry.number} pokemon={entry} />
      ))}
    </div>
  );
}
