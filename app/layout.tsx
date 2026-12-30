import "./upgrades.css";
import "./globals.css";
import "./languages.css";
export const metadata = {
  title: "AgroMitra AI • Farm advisor",
  description:
    "Plan your farm day with local weather, crop checks, soil reports and Mitra.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
