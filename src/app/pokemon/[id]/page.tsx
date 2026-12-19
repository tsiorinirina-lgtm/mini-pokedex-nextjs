import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchPokemonProfile } from "@/lib/pokeapi";
import { PokemonProfile } from "@/app/components/pokemon-profile";
import styles from "./pokemon-profile.module.css";

type PokemonPageProps = {
  params: Promise<{ id: string }>;
};

export default function PokemonPage({ params }: PokemonPageProps) {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <p className={styles.loading} role="status">
            Loading Pokémon details…
          </p>
        </main>
      }
    >
      <PokemonPageContent params={params} />
    </Suspense>
  );
}

async function PokemonPageContent({ params }: PokemonPageProps) {
  const { id } = await params;
  const number = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(number) || number <= 0) {
    notFound();
  }

  const pokemon = await fetchPokemonProfile(number);

  if (!pokemon) {
    notFound();
  }

  return <PokemonProfile pokemon={pokemon} />;
}
