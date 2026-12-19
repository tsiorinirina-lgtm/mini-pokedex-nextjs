import styles from "../page.module.css";

export function LoadingPokemonGrid() {
  return (
    <div className={styles.grid} aria-label="Loading Pokémon">
      {Array.from({ length: 12 }, (_, index) => (
        <div
          className={styles.skeletonCard}
          key={index}
          aria-hidden="true"
        >
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

export function CollectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className={styles.messagePanel} role="alert">
      <span className={styles.messageIcon} aria-hidden="true">
        !
      </span>
      <div>
        <h3>Couldn’t load the collection</h3>
        <p>{message} Check your connection and try again.</p>
      </div>
      <button className={styles.retryButton} onClick={onRetry} type="button">
        Try again
      </button>
    </div>
  );
}

export function EmptyPokemonState({ onClear }: { onClear: () => void }) {
  return (
    <div className={styles.emptyState}>
      <span className={styles.emptyIcon} aria-hidden="true">
        ?
      </span>
      <h3>No Pokémon found</h3>
      <p>Adjust your search, height, or weight filters.</p>
      <button className={styles.clearButton} onClick={onClear} type="button">
        Clear filters
      </button>
    </div>
  );
}
