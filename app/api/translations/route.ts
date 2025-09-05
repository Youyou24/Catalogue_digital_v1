import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Type pour les traductions
type Translation = {
  object_id: number
  lang: string
  value: string
  type_object: string
  field: string
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const objectId = Number(searchParams.get('object_id'))
    const objectType = searchParams.get('object_type')

    if (!objectId || isNaN(objectId) || !objectType) {
      return NextResponse.json(
        { error: "object_id (number) and object_type are required" },
        { status: 400 }
      )
    }

    // Récupérer les traductions depuis la table objectHasLangage
    const translations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: objectId,
        type_object: objectType,
      },
      select: {
        object_id: true,
        langage: {
          select: {
            code: true,
            name: true
          }
        },
        designation: true,
        type_object: true,
        object_has_langage_id: true,
        // Ajoutez d'autres champs nécessaires
      }
    })

    // Formater les données pour correspondre à ce que le frontend attend
    // Type pour la réponse des traductions
    type TranslationResponse = {
      lang: string
      value: string
      language: {
        code: string
        name: string
      }
    }

    const formattedTranslations: TranslationResponse[] = translations.map((t: any) => ({
      lang: t.langage?.code || '',
      value: t.designation || '',
      language: {
        code: t.langage?.code || '',
        name: t.langage?.name || ''
      }
    }))

    return NextResponse.json(formattedTranslations)
  } catch (error) {
    console.error("Error fetching translations:", error)
    return NextResponse.json(
      { error: "Failed to fetch translations" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { object_id, object_type, lang, field, value } = await request.json()

    if (!object_id || !object_type || !lang || value === undefined) {
      return NextResponse.json(
        { error: "object_id, object_type, lang, and value are required" },
        { status: 400 }
      )
    }

    // Trouver l'ID de la langue correspondant au code
    const langage = await prisma.langage.findFirst({
      where: { code: lang }
    })

    if (!langage) {
      return NextResponse.json(
        { error: `Langue non trouvée: ${lang}` },
        { status: 400 }
      )
    }

    // Vérifier si une traduction existe déjà pour cette combinaison
    const existingTranslation = await prisma.objectHasLangage.findFirst({
      where: {
        object_id: Number(object_id),
        type_object: object_type,
        langage_id: langage.langage_id
      }
    })

    let result
    if (existingTranslation) {
      // Mettre à jour la traduction existante
      result = await prisma.objectHasLangage.update({
        where: { 
          object_has_langage_id: existingTranslation.object_has_langage_id 
        },
        data: { 
          designation: value
        }
      })
    } else {
      // Créer une nouvelle traduction
      result = await prisma.objectHasLangage.create({
        data: {
          object_id: Number(object_id),
          langage_id: langage.langage_id,
          type_object: object_type,
          designation: value,
          // Ajoutez d'autres champs nécessaires
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        lang: langage.code,
        value: result.designation,
        language: {
          code: langage.code,
          name: langage.name
        }
      }
    })
  } catch (error) {
    console.error("Error saving translation:", error)
    return NextResponse.json(
      { error: "Failed to save translation" },
      { status: 500 }
    )
  }
}
