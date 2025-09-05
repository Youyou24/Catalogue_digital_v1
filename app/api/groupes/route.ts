import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Helper function to get images for an object
async function getObjectImages(objectId: number, objectType: string) {
  return await prisma.objectHasImage.findMany({
    where: {
      object_id: objectId,
      type_object: objectType,
    },
    include: {
      image: true,
    },
  })
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const language = searchParams.get("language") || "FR"

    // Get language ID
    const languageRecord = await prisma.langage.findFirst({
      where: { code: language },
    })

    if (!languageRecord) {
      return NextResponse.json({ error: "Language not found" }, { status: 404 })
    }

    const groupes = await prisma.groupe.findMany({
      include: {
        _count: {
          select: {
            produits: {
              where: {
                actif: true,
              },
            },
          },
        },
      },
      orderBy: [{ ordre: "asc" }, { groupename: "asc" }],
    })

    // Récupérer les traductions manuellement avec les langues
    const groupesWithTranslations = await Promise.all(
      groupes.map(async (groupe) => {
        const translations = await prisma.objectHasLangage.findMany({
          where: {
            object_id: groupe.groupe_id,
            type_object: "GROUPE",
          },
          include: {
            langage: {
              select: {
                langage_id: true,
                name: true,
                code: true,
              },
            },
          },
        })

        console.log(`Translations for groupe ${groupe.groupe_id}:`, translations)

        return {
          ...groupe,
          translations,
        }
      })
    )

    // Add images to each groupe with translations
    const groupesWithImages = await Promise.all(
      groupesWithTranslations.map(async (groupe) => {
        const images = await getObjectImages(groupe.groupe_id, "GROUPE")
        return {
          ...groupe,
          images,
        }
      })
    )

    return NextResponse.json(groupesWithImages)
  } catch (error) {
    console.error("Error fetching groupes:", error)
    return NextResponse.json({ error: "Failed to fetch groupes" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { groupename, actif, ordre, translations, imageId } = body

    console.log('POST /api/groupes - Body received:', { groupename, actif, ordre, translations, imageId })

    // Create the groupe first
    const groupe = await prisma.groupe.create({
      data: {
        groupename,
        actif: actif ?? true,
        ordre,
      },
    })

    console.log('Groupe created:', groupe)

    // Add translations after groupe creation (outside transaction)
    if (translations && translations.length > 0) {
      console.log('Processing translations:', translations)
      // Validate that all languages exist
      const languageIds = translations.map((t: any) => t.langage_id)
      const existingLanguages = await prisma.langage.findMany({
        where: { langage_id: { in: languageIds } },
        select: { langage_id: true },
      })

      const validLanguageIds = existingLanguages.map(l => l.langage_id)
      const validTranslations = translations.filter((t: any) => 
        validLanguageIds.includes(t.langage_id) && t.designation?.trim()
      )

      if (validTranslations.length > 0) {
        // Créer les traductions avec SQL brut pour éviter les contraintes FK
        for (const translation of validTranslations) {
          try {
            console.log('Creating translation with raw SQL:', {
              langage_id: translation.langage_id,
              object_id: groupe.groupe_id,
              type_object: "GROUPE",
              designation: translation.designation.trim(),
            })
            
            await prisma.$executeRaw`
              INSERT INTO OBJECT_HAS_LANGAGE (langage_id, object_id, type_object, designation)
              VALUES (${translation.langage_id}, ${groupe.groupe_id}, 'GROUPE', ${translation.designation.trim()})
            `
            
            console.log('Translation created successfully with raw SQL')
          } catch (error) {
            console.error(`Error creating translation for language ${translation.langage_id}:`, error)
          }
        }
      }
    }

    // Add image if provided
    if (imageId) {
      await prisma.objectHasImage.create({
        data: {
          image_id: imageId,
          object_id: groupe.groupe_id,
          type_object: "GROUPE",
        },
      })
    }

    // Fetch the complete groupe with translations manually
    const groupeTranslations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: groupe.groupe_id,
        type_object: "GROUPE",
      },
      include: {
        langage: true,
      },
    })

    const images = await getObjectImages(groupe.groupe_id, "GROUPE")
    const groupeWithImages = {
      ...groupe,
      translations: groupeTranslations,
      images,
    }

    return NextResponse.json(groupeWithImages, { status: 201 })
  } catch (error) {
    console.error("Error creating groupe:", error)
    return NextResponse.json({ error: "Failed to create groupe" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { groupe_id, groupename, actif, ordre, translations, imageId } = body

    if (!groupe_id) {
      return NextResponse.json({ error: "Groupe ID is required" }, { status: 400 })
    }

    // Update the groupe
    const updatedGroupe = await prisma.groupe.update({
      where: { groupe_id },
      data: {
        groupename,
        actif: actif ?? true,
        ordre,
      },
    })

    // Update translations if provided
    if (translations && translations.length > 0) {
      // Delete existing translations
      await prisma.objectHasLangage.deleteMany({
        where: {
          object_id: groupe_id,
          type_object: "GROUPE",
        },
      })

      // Add new translations
      await prisma.objectHasLangage.createMany({
        data: translations.map((translation: any) => ({
          langage_id: translation.langage_id,
          object_id: groupe_id,
          type_object: "GROUPE",
          designation: translation.designation,
        })),
      })
    }

    // Update image if provided
    if (imageId !== undefined) {
      // Delete existing image associations
      await prisma.objectHasImage.deleteMany({
        where: {
          object_id: groupe_id,
          type_object: "GROUPE",
        },
      })

      // Add new image if provided
      if (imageId) {
        await prisma.objectHasImage.create({
          data: {
            image_id: imageId,
            object_id: groupe_id,
            type_object: "GROUPE",
          },
        })
      }
    }

    // Fetch the complete updated groupe
    const completeGroupe = await prisma.groupe.findUnique({
      where: { groupe_id },
    });

    // Fetch translations separately using raw query
    const groupeTranslations = await prisma.$queryRaw`
      SELECT ohl.*, l.name as langage_name, l.code as langage_code
      FROM OBJECT_HAS_LANGAGE ohl
      JOIN LANGAGE l ON ohl.langage_id = l.langage_id
      WHERE ohl.object_id = ${groupe_id} AND ohl.type_object = 'GROUPE'
    `;

    // Add images and translations to the response
    const images = await getObjectImages(groupe_id, "GROUPE")
    const groupeWithImages = {
      ...completeGroupe,
      images,
      translations: groupeTranslations,
    }

    return NextResponse.json(groupeWithImages)
  } catch (error) {
    console.error("Error updating groupe:", error)
    return NextResponse.json({ error: "Failed to update groupe" }, { status: 500 })
  }
}
