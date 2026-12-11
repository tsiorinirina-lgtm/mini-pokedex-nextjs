import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokédex — Meet the First 100 Pokémon",
  description:
    "Explore the first 100 Pokémon in a searchable, illustrated Pokédex powered by PokéAPI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
