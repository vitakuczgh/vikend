import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT"],
});

// Kurzíva jen pro drobné nadtitulky, proto se nepřednačítá (nezdržuje hlavní obsah)
const frauncesItalic = Fraunces({
  variable: "--font-fraunces-italic",
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT"],
  style: "italic",
  preload: false,
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="cs"
      className={`${fraunces.variable} ${frauncesItalic.variable} ${figtree.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
