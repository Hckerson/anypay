import { IconChartLine } from "@tabler/icons-react";

export default function Attribution({ source = "coingecko", simulated = false }: { source?: "coingecko" | "geckoterminal"; simulated?: boolean }) {
  const isGeckoTerminal = source === "geckoterminal";
  return (
    <a className="attribution" href={isGeckoTerminal ? "https://www.geckoterminal.com/" : "https://www.coingecko.com/en/api"} target="_blank" rel="noreferrer">
      <span className="attribution__mark"><IconChartLine size={11} /></span>
      {simulated
        ? isGeckoTerminal ? "Test data · GeckoTerminal methodology" : "Test FX · CoinGecko methodology"
        : isGeckoTerminal ? "On-chain data provided by GeckoTerminal" : "Powered by CoinGecko API"}
    </a>
  );
}
