import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Récupérer les paramètres depuis la base de données
    // Pour l'instant, on utilise une table simple ou des variables d'environnement
    // On peut créer une table Settings plus tard si nécessaire
    
    const settings = {
      cover_logo: process.env.COVER_LOGO_URL || null,
      company_name: process.env.COMPANY_NAME || "",
      company_address: process.env.COMPANY_ADDRESS || ""
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error fetching settings:", error)
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { cover_logo, company_name, company_address } = await request.json()

    // Pour l'instant, on peut stocker dans des variables d'environnement ou créer une table
    // Ici, on va créer une table Settings simple
    
    // Vérifier si un enregistrement de paramètres existe
    let settings = await prisma.$queryRaw`
      SELECT * FROM settings WHERE id = 1 LIMIT 1
    ` as any[]

    if (settings.length === 0) {
      // Créer un nouvel enregistrement
      await prisma.$executeRaw`
        INSERT INTO settings (id, cover_logo, company_name, company_address, created_at, updated_at)
        VALUES (1, ${cover_logo}, ${company_name}, ${company_address}, NOW(), NOW())
      `
    } else {
      // Mettre à jour l'enregistrement existant
      await prisma.$executeRaw`
        UPDATE settings 
        SET cover_logo = ${cover_logo}, 
            company_name = ${company_name}, 
            company_address = ${company_address},
            updated_at = NOW()
        WHERE id = 1
      `
    }

    return NextResponse.json({ 
      success: true,
      cover_logo,
      company_name,
      company_address
    })
  } catch (error) {
    console.error("Error saving settings:", error)
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 })
  }
}
