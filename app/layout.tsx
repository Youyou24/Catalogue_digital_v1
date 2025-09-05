import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { MainLayout } from "@/components/main-layout"
import { Toaster } from "@/components/toaster"

export const metadata: Metadata = {
  title: "Catalogue Digital NPG",
  description: "Système de gestion de catalogues numériques",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <MainLayout>{children}</MainLayout>
        <Toaster />
      </body>
    </html>
  )
}
