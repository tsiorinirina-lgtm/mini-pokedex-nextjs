import Link from "next/link";
import styles from "../page.module.css";

export function PokedexHeader() {
  return (
    <header className={styles.topbar}>
      <Link className={styles.brand} href="/" aria-label="Pokédex home">
        <img src="/favicon.png" alt="" width="24" height="24" />
        POKÉDEX
      </Link>
      <span className={styles.topbarNote}>
        <span className={styles.statusDot} />
        THE ORIGINAL 100
      </span>
    </header>
  );
}
