import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Récupérer le logo de page de garde depuis la table IMAGE
    // On utilise un nom spécial pour identifier le logo de page de garde
    const coverLogoImage = await prisma.image.findFirst({
      where: {
        name: 'cover_logo'
      }
    })

    return NextResponse.json({
      cover_logo: coverLogoImage?.storage || null
    })
  } catch (error) {
    console.error("Error fetching cover logo:", error)
    return NextResponse.json({ error: "Failed to fetch cover logo" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { cover_logo } = await request.json()

    if (cover_logo) {
      // Supprimer l'ancien logo de page de garde s'il existe
      await prisma.image.deleteMany({
        where: {
          name: 'cover_logo'
        }
      })

      // Créer un nouvel enregistrement pour le logo de page de garde
      await prisma.image.create({
        data: {
          name: 'cover_logo',
          storage: cover_logo
        }
      })
    } else {
      // Supprimer le logo de page de garde
      await prisma.image.deleteMany({
        where: {
          name: 'cover_logo'
        }
      })
    }

    return NextResponse.json({ 
      success: true,
      cover_logo
    })
  } catch (error) {
    console.error("Error saving cover logo:", error)
    return NextResponse.json({ error: "Failed to save cover logo" }, { status: 500 })
  }
}
