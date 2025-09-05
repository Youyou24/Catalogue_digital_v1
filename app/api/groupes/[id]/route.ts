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
    const groupeId = Number.parseInt(id)

    const groupe = await prisma.groupe.findUnique({
      where: { groupe_id: groupeId },
      include: {
        _count: {
          select: {
            produits: true,
          },
        },
      },
    })

    if (!groupe) {
      return NextResponse.json({ error: "Groupe not found" }, { status: 404 })
    }

    // Fetch translations manually
    const groupeTranslations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: groupeId,
        type_object: "GROUPE",
      },
      include: {
        langage: true,
      },
    })

    // Add images to the response
    const images = await getObjectImages(groupeId, "GROUPE")
    const groupeWithImages = {
      ...groupe,
      translations: groupeTranslations,
      images,
    }

    return NextResponse.json(groupeWithImages)
  } catch (error) {
    console.error("Error fetching groupe:", error)
    return NextResponse.json({ error: "Failed to fetch groupe" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const groupeId = parseInt(id)
    const body = await request.json()
    const { groupename, actif, ordre, translations, imageId } = body

    // Use a transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // First, verify the groupe exists
      const existingGroupe = await tx.groupe.findUnique({
        where: { groupe_id: groupeId },
      })

      if (!existingGroupe) {
        throw new Error("Groupe not found")
      }

      // Update the groupe
      const updatedGroupe = await tx.groupe.update({
        where: { groupe_id: groupeId },
        data: {
          groupename,
          actif,
          ordre,
        },
      })

      return updatedGroupe
    })

    // Update translations outside transaction to avoid FK constraints
    if (translations) {
      // Delete existing translations
      await prisma.objectHasLangage.deleteMany({
        where: {
          object_id: groupeId,
          type_object: "GROUPE",
        },
      })

      // Add new translations
      if (translations.length > 0) {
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

        // Create translations one by one to avoid FK constraint issues
        for (const translation of validTranslations) {
          await prisma.objectHasLangage.create({
            data: {
              langage_id: translation.langage_id,
              object_id: groupeId,
              type_object: "GROUPE",
              designation: translation.designation.trim(),
            },
          })
        }
      }
    }


    // Update image (outside transaction to avoid conflicts)
    if (imageId !== undefined) {
      // Delete existing image
      await prisma.objectHasImage.deleteMany({
        where: {
          object_id: groupeId,
          type_object: "GROUPE",
        },
      })

      // Add new image if provided
      if (imageId) {
        await prisma.objectHasImage.create({
          data: {
            image_id: imageId,
            object_id: groupeId,
            type_object: "GROUPE",
          },
        })
      }
    }

    // Fetch the updated groupe with translations manually
    const updatedGroupe = await prisma.groupe.findUnique({
      where: { groupe_id: groupeId },
    })

    // Fetch translations manually
    const groupeTranslations = await prisma.objectHasLangage.findMany({
      where: {
        object_id: groupeId,
        type_object: "GROUPE",
      },
      include: {
        langage: true,
      },
    })

    // Add images to the response
    const images = await getObjectImages(groupeId, "GROUPE")
    const groupeWithImages = {
      ...updatedGroupe,
      translations: groupeTranslations,
      images,
    }

    return NextResponse.json(groupeWithImages)
  } catch (error) {
    console.error("Error updating groupe:", error)
    return NextResponse.json({ error: "Failed to update groupe" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const groupeId = Number.parseInt(id)

    // Check if groupe has products
    const productsCount = await prisma.produit.count({
      where: { groupe_id: groupeId },
    })

    if (productsCount > 0) {
      return NextResponse.json({ error: "Cannot delete groupe with associated products" }, { status: 400 })
    }

    // Delete related translations
    await prisma.objectHasLangage.deleteMany({
      where: {
        object_id: groupeId,
        type_object: "GROUPE",
      },
    })

    // Delete related images
    await prisma.objectHasImage.deleteMany({
      where: {
        object_id: groupeId,
        type_object: "GROUPE",
      },
    })

    // Delete the groupe
    await prisma.groupe.delete({
      where: { groupe_id: groupeId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting groupe:", error)
    return NextResponse.json({ error: "Failed to delete groupe" }, { status: 500 })
  }
}
