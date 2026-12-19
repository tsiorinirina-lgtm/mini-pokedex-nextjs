import Image from "next/image";
import Link from "next/link";
import { formatPokemonName, formatPokemonNumber } from "@/lib/stringutils";
import { OFFICIAL_ARTWORK, type Pokemon } from "@/lib/pokeapi";
import styles from "../page.module.css";
export function Card({ pokemon }: { pokemon: Pokemon }) {
  const name = formatPokemonName(pokemon.name);

  return (
    <Link
      href={`/pokemon/${pokemon.number}`}
      className={styles.cardLink}
      aria-label={`View ${name} details`}
    >
      <article className={styles.card}>
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>POKÉMON</span>
          <span className={styles.cardNumber}>
            #{formatPokemonNumber(pokemon.number)}
          </span>
        </div>
        <div className={styles.artwork}>
          <div className={styles.artworkHalo} />
          <Image
            src={`${OFFICIAL_ARTWORK}/${pokemon.number}.png`}
            alt={`${name}, number ${pokemon.number}`}
            width={220}
            height={220}
            unoptimized
            preload={pokemon.number <= 8}
          />
        </div>
        <div className={styles.cardBottom}>
          <h3>{name}</h3>
          <p className={styles.cardMeasurements}>
            Height: {pokemon.heightCm} cm · Weight:{" "}
            {pokemon.weightKg.toFixed(1)} kg
          </p>
          <div
            className={styles.typeBadges}
            role="group"
            aria-label={`${name} types`}
          >
            {pokemon.types.map((type) => (
              <span className={styles.typeBadge} key={type}>
                <Image src={`/${type}.svg`} alt="" width={18} height={18} />
                {type}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}