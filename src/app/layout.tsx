import type { Metadata } from "next";
import { Average_Sans } from "next/font/google";
import "./globals.css";

const averageSans = Average_Sans({
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pokédex — Meet the First 100 Pokémon",
  description:
    "Explore the first 100 Pokémon in a searchable, illustrated Pokédex powered by PokéAPI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={averageSans.className}>
      <body>{children}</body>
    </html>
  );
}
