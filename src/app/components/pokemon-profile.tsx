import Image from "next/image";
import Link from "next/link";
import {
  formatPokemonName,
  formatPokemonNumber,
} from "@/lib/stringutils";
import type { PokemonProfile } from "@/lib/pokeapi";
import styles from "../pokemon/[id]/pokemon-profile.module.css";

export function PokemonProfile({ pokemon }: { pokemon: PokemonProfile }) {
  const name = formatPokemonName(pokemon.name);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.backLink} href="/">
          <span aria-hidden="true">←</span> Back to Pokédex
        </Link>
        <span className={styles.number}>
          #{formatPokemonNumber(pokemon.number)}
        </span>
      </header>

      <article>
        <section className={styles.hero} aria-labelledby="pokemon-name">
          <div className={styles.artworkPanel}>
            <div className={styles.artworkHalo} />
            <Image
              className={styles.officialArtwork}
              src={pokemon.officialArtwork}
              alt={`${name} official artwork`}
              width={420}
              height={420}
              unoptimized
              preload
            />
          </div>

          <div className={styles.overview}>
            <p className={styles.eyebrow}>POKÉMON PROFILE</p>
            <h1 id="pokemon-name">{name}</h1>
            <div
              className={styles.types}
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

            <section className={styles.description} aria-labelledby="entry-title">
              <h2 id="entry-title">Pokédex entry</h2>
              {pokemon.descriptionVersion && (
                <p className={styles.version}>
                  Latest English entry:{" "}
                  {formatPokemonName(pokemon.descriptionVersion)}
                </p>
              )}
              <p>
                {pokemon.description ??
                  "No English Pokédex entry is available."}
              </p>
            </section>

            <dl className={styles.facts}>
              <div>
                <dt>Height</dt>
                <dd>{pokemon.heightCm} cm</dd>
              </div>
              <div>
                <dt>Weight</dt>
                <dd>{pokemon.weightKg.toFixed(1)} kg</dd>
              </div>
              <div>
                <dt>Habitat</dt>
                <dd>
                  {pokemon.habitat
                    ? formatPokemonName(pokemon.habitat)
                    : "Unknown"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className={styles.detailGrid}>
          <section className={styles.detailPanel} aria-labelledby="abilities-title">
            <h2 id="abilities-title">Abilities</h2>
            <ul className={styles.abilityList}>
              {pokemon.abilities.map((ability) => (
                <li key={ability.name}>
                  <span>{formatPokemonName(ability.name)}</span>
                  {ability.isHidden && (
                    <span className={styles.hiddenLabel}>Hidden</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.detailPanel} aria-labelledby="sprite-title">
            <h2 id="sprite-title">Front sprite</h2>
            {pokemon.frontDefault ? (
              <Image
                className={styles.sprite}
                src={pokemon.frontDefault}
                alt={`${name} front sprite`}
                width={120}
                height={120}
                unoptimized
              />
            ) : (
              <p className={styles.unavailable}>No front sprite available.</p>
            )}
          </section>

          <section className={styles.detailPanel} aria-labelledby="cry-title">
            <h2 id="cry-title">Latest cry</h2>
            {pokemon.latestCry ? (
              <audio
                className={styles.audio}
                controls
                preload="none"
                src={pokemon.latestCry}
                aria-label={`${name} latest cry`}
              >
                Your browser does not support audio playback.
              </audio>
            ) : (
              <p className={styles.unavailable}>No latest cry available.</p>
            )}
          </section>
        </div>
      </article>
    </main>
  );
}
