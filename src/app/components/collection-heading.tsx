import styles from "../page.module.css";

type CollectionHeadingProps = {
  isLoading: boolean;
  error: string | null;
  resultCount: number;
};

export function CollectionHeading({
  isLoading,
  error,
  resultCount,
}: CollectionHeadingProps) {
  const count = isLoading
    ? "Loading the collection…"
    : error
      ? "Collection unavailable"
      : resultCount > 1
        ? `${resultCount} Pokémons`
        : `${resultCount} Pokémon`;

  return (
    <div className={styles.collectionHeading}>
      <div>
        <p className={styles.eyebrow}>THE KANTO COLLECTION</p>
        <h2 id="collection-title">Find your Pokémon</h2>
      </div>
      <p className={styles.collectionCount} aria-live="polite">
        {count}
      </p>
    </div>
  );
}
