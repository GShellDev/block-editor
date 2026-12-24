import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Block Editor — workspace por blocos",
  description:
    "Workspace colaborativo em que páginas, databases e views nascem do mesmo modelo: tudo é um bloco.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
