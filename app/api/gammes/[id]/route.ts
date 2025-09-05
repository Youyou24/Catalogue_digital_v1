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

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const gammeId = Number.parseInt(id)

    const gamme = await prisma.gamme.findUnique({
      where: { gamme_id: gammeId },
      include: {
        _count: {
          select: {
            produits: true,
          },
        },
      },
    })

    if (!gamme) {
      return NextResponse.json({ error: "Gamme not found" }, { status: 404 })
    }

    // Fetch translations manually
    const translations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: gammeId,
        type_object: "GAMME",
      },
      include: {
        langage: true,
      },
    })

    // Add images to the response
    const images = await getObjectImages(gammeId, "GAMME")
    const gammeWithImages = {
      ...gamme,
      translations,
      object_images: images,
    }

    return NextResponse.json(gammeWithImages)
  } catch (error) {
    console.error("Error fetching gamme:", error)
    return NextResponse.json({ error: "Failed to fetch gamme" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const gammeId = Number.parseInt(id)
    const body = await request.json()
    const { name, actif, ordre, logo, imageId, translations } = body

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    // Update the gamme
    const gamme = await prisma.gamme.update({
      where: { gamme_id: gammeId },
      data: {
        name: name.trim(),
        actif: actif ?? true,
        ordre: ordre || null,
        logo: logo || null,
      },
    })

    // Update translations using raw SQL to avoid FK constraints
    if (translations) {
      // Delete existing translations
      await prisma.$executeRaw`DELETE FROM OBJECT_HAS_LANGAGE WHERE object_id = ${gammeId} AND type_object = 'GAMME'`

      // Add new translations
      if (translations.length > 0) {
        for (const translation of translations) {
          await prisma.$executeRaw`
            INSERT INTO OBJECT_HAS_LANGAGE (langage_id, object_id, type_object, designation)
            VALUES (${translation.langage_id}, ${gammeId}, 'GAMME', ${translation.designation})
          `
        }
      }
    }

    // Update image
    if (imageId !== undefined) {
      // Delete existing image
      await prisma.objectHasImage.deleteMany({
        where: {
          object_id: gammeId,
          type_object: "GAMME",
        },
      })

      // Add new image if provided
      if (imageId) {
        await prisma.objectHasImage.create({
          data: {
            image_id: imageId,
            object_id: gammeId,
            type_object: "GAMME",
          },
        })
      }
    }

    // Fetch the updated gamme
    const updatedGamme = await prisma.gamme.findUnique({
      where: { gamme_id: gammeId },
    })

    // Fetch translations manually
    const gammeTranslations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: gammeId,
        type_object: "GAMME",
      },
      include: {
        langage: true,
      },
    })

    // Add images to the response
    const images = await getObjectImages(gammeId, "GAMME")
    const gammeWithImages = {
      ...updatedGamme,
      translations: gammeTranslations,
      object_images: images,
    }

    return NextResponse.json(gammeWithImages)
  } catch (error) {
    console.error("Error updating gamme:", error)
    return NextResponse.json({ error: "Failed to update gamme" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const gammeId = Number.parseInt(id)

    // Check if gamme has products
    const productsCount = await prisma.produit.count({
      where: { gamme_id: gammeId },
    })

    if (productsCount > 0) {
      return NextResponse.json({ error: "Cannot delete gamme with associated products" }, { status: 400 })
    }

    // Delete related translations
    await prisma.objectHasLangage.deleteMany({
      where: {
        object_id: gammeId,
        type_object: "GAMME",
      },
    })

    // Delete related images
    await prisma.objectHasImage.deleteMany({
      where: {
        object_id: gammeId,
        type_object: "GAMME",
      },
    })

    // Delete the gamme
    await prisma.gamme.delete({
      where: { gamme_id: gammeId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting gamme:", error)
    return NextResponse.json({ error: "Failed to delete gamme" }, { status: 500 })
  }
}
