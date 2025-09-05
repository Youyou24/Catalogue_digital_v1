import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const language = searchParams.get("language") || "FR"
    const groupeId = searchParams.get("groupeId")

    // Get language ID
    const languageRecord = await prisma.langage.findFirst({
      where: { code: language },
    })

    if (!languageRecord) {
      return NextResponse.json({ error: "Language not found" }, { status: 404 })
    }

    // Build where clause - filter by groupe_id if provided
    const whereClause: any = {
      // Only include gammes that have at least one active product
      produits: {
        some: {
          actif: true,
          ...(groupeId ? { groupe_id: parseInt(groupeId) } : {})
        }
      }
    }

    const gammes = await prisma.gamme.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            produits: {
              where: {
                actif: true
              }
            },
          },
        },
      },
      orderBy: [{ ordre: "asc" }, { name: "asc" }],
    })

    // Add images and translations to each gamme
    const transformedGammes = await Promise.all(
      gammes.map(async (gamme) => {
        // Fetch translations manually
        const translations = await prisma.objectHasLangage.findMany({
          where: {
            object_id: gamme.gamme_id,
            type_object: "GAMME",
            langage_id: languageRecord.langage_id,
          },
          include: {
            langage: true,
          },
        })

        const images = await prisma.objectHasImage.findMany({
          where: {
            object_id: gamme.gamme_id,
            type_object: "GAMME",
          },
          include: {
            image: true,
          },
        })
        
        // Get the translation for the requested language
        const translation = translations[0]

        return {
          ...gamme,
          name: translation?.designation || gamme.name,
          displayName: translation?.designation || gamme.name,
          translations,
          object_images: images,
        }
      })
    )

    return NextResponse.json(transformedGammes)
  } catch (error) {
    console.error("Error fetching gammes:", error)
    return NextResponse.json({ error: "Failed to fetch gammes" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, actif, ordre, logo, imageId, translations } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const gamme = await prisma.gamme.create({
      data: {
        name: name.trim(),
        actif: actif ?? true,
        ordre: ordre || null,
        logo: logo || null,
      },
    })

    // Add translations if provided
    if (translations && translations.length > 0) {
      await prisma.objectHasLangage.createMany({
        data: translations.map((translation: any) => ({
          langage_id: translation.langage_id,
          object_id: gamme.gamme_id,
          type_object: "GAMME",
          designation: translation.designation,
        })),
      })
    }

    // Add image association if provided
    if (imageId) {
      await prisma.objectHasImage.create({
        data: {
          image_id: imageId,
          object_id: gamme.gamme_id,
          type_object: "GAMME",
        },
      })
    }

    return NextResponse.json(gamme, { status: 201 })
  } catch (error) {
    console.error("Error creating gamme:", error)
    return NextResponse.json({ error: "Failed to create gamme" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const { gamme_id, name, actif, ordre, logo, imageId, translations } = await request.json()

    if (!gamme_id) {
      return NextResponse.json({ error: "Gamme ID is required" }, { status: 400 })
    }

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    // Update the gamme
    const updatedGamme = await prisma.gamme.update({
      where: { gamme_id },
      data: {
        name: name.trim(),
        actif: actif ?? true,
        ordre: ordre || null,
        logo: logo || null,
      },
    })

    // Update translations if provided
    if (translations && translations.length > 0) {
      // Delete existing translations
      await prisma.objectHasLangage.deleteMany({
        where: {
          object_id: gamme_id,
          type_object: "GAMME",
        },
      })

      // Add new translations
      await prisma.objectHasLangage.createMany({
        data: translations.map((translation: any) => ({
          langage_id: translation.langage_id,
          object_id: gamme_id,
          type_object: "GAMME",
          designation: translation.designation,
        })),
      })
    }

    // Update image association if provided
    if (imageId !== undefined) {
      // Delete existing image associations
      await prisma.objectHasImage.deleteMany({
        where: {
          object_id: gamme_id,
          type_object: "GAMME",
        },
      })

      // Add new image if provided
      if (imageId) {
        await prisma.objectHasImage.create({
          data: {
            image_id: imageId,
            object_id: gamme_id,
            type_object: "GAMME",
          },
        })
      }
    }

    // Fetch the complete updated gamme
    const completeGamme = await prisma.gamme.findUnique({
      where: { gamme_id },
    })

    // Fetch translations manually
    const gammeTranslations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: gamme_id,
        type_object: "GAMME",
      },
      include: {
        langage: true,
      },
    })

    // Add images to the response
    const images = await prisma.objectHasImage.findMany({
      where: {
        object_id: gamme_id,
        type_object: "GAMME",
      },
      include: {
        image: true,
      },
    })

    const gammeWithImages = {
      ...completeGamme,
      translations: gammeTranslations,
      object_images: images,
    }

    return NextResponse.json(gammeWithImages)
  } catch (error) {
    console.error("Error updating gamme:", error)
    return NextResponse.json({ error: "Failed to update gamme" }, { status: 500 })
  }
}
