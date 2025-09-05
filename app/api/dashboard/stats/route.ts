import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Compter les catalogues
    const cataloguesCount = await prisma.catalogueHeader.count()

    // Compter les produits
    const produitsCount = await prisma.produit.count()

    // Compter les gammes
    const gammesCount = await prisma.gamme.count()

    // Compter les langues
    const languesCount = await prisma.langage.count()

    const stats = {
      catalogues: cataloguesCount,
      produits: produitsCount,
      gammes: gammesCount,
      langues: languesCount,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
