import styles from "../page.module.css";

export function PokedexFooter() {
  return (
    <footer className={styles.footer}>
      <span>Made for curious trainers, everywhere.</span>
      <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
        Data from PokéAPI <span aria-hidden="true">↗</span>
      </a>
    </footer>
  );
}
