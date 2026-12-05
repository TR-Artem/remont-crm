import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

// До первой отрисовки выставляем тему: сохранённый выбор, иначе системная. Без этого
// на тёмной системе страница мигает светлым фоном.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var dark=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=dark?"dark":"light";}catch(e){}})();`;

// Literata — книжный серif для заголовков и цифр, Manrope — спокойный гротеск для интерфейса.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "cyrillic"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "РемонтCRM — журнал заявок",
  description: "Заявки, мастера, касса и реклама службы бытового ремонта. Демо-стенд.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${manrope.variable} ${literata.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-text font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
