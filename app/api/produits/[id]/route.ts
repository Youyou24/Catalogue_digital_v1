import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // Attendre la résolution des paramètres
    const params = await Promise.resolve(context.params)
    const productId = Number.parseInt(params.id)
    
    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "ID de produit invalide" },
        { status: 400 }
      )
    }

    // Récupérer d'abord le produit avec ses relations de base
    const produit = await prisma.produit.findUnique({
      where: { produit_id: productId },
      include: {
        gamme: {
          select: {
            name: true,
          },
        },
        groupe: {
          select: {
            groupename: true,
          },
        },
      },
    })

    // Récupérer les images associées séparément
    const imageAssociations = await prisma.objectHasImage.findMany({
      where: {
        object_id: productId,
        type_object: 'PRODUIT',
      },
      include: {
        image: true,
      },
    })

    if (!produit) {
      return NextResponse.json(
        { error: "Produit non trouvé" },
        { status: 404 }
      )
    }

    // Fusionner les données
    const produitAvecImages = {
      ...produit,
      images: imageAssociations
        .filter(assoc => assoc.image)
        .map(assoc => ({
          id: assoc.image.image_id,
          name: assoc.image.name,
          url: `/api/images/${assoc.image.image_id}`,
          storage: assoc.image.storage
        }))
    }

    return NextResponse.json(produitAvecImages)
  } catch (error) {
    console.error("Erreur lors de la récupération du produit:", error)
    return NextResponse.json(
      { error: "Erreur lors de la récupération du produit" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // Attendre la résolution des paramètres
    const params = await Promise.resolve(context.params)
    const productId = Number.parseInt(params.id)
    const body = await request.json()
    const { name, code, colisage, dosage, gamme_id, groupe_id, actif, ordre, image_id } = body

    // Démarrer une transaction
    const produit = await prisma.$transaction(async (prisma) => {
      // Mettre à jour le produit
      await prisma.produit.update({
        where: { produit_id: productId },
        data: {
          name,
          code,
          colisage,
          dosage,
          gamme_id,
          groupe_id,
          actif,
          ordre,
        },
      })

      // Gérer les images
      if (image_id && image_id !== 'none') {
        // Convertir l'ID en nombre
        const imageId = parseInt(image_id as string, 10)
        
        // Vérifier si une image existe déjà pour ce produit
        const existingImage = await prisma.objectHasImage.findFirst({
          where: {
            object_id: productId,
            type_object: 'PRODUIT'
          }
        })

        if (existingImage) {
          // Mettre à jour l'image existante
          await prisma.objectHasImage.update({
            where: { object_has_image_id: existingImage.object_has_image_id },
            data: {
              image_id: imageId
            }
          })
        } else {
          // Créer une nouvelle entrée dans object_has_image
          await prisma.objectHasImage.create({
            data: {
              object_id: productId,
              type_object: 'PRODUIT',
              image_id: imageId
            }
          })
        }
      }

      // Récupérer le produit mis à jour avec ses relations
      return prisma.produit.findUnique({
        where: { produit_id: productId },
        include: {
          gamme: { select: { name: true } },
          groupe: { select: { groupename: true } },
          _count: { select: { catalogue_details: true } },
        },
      })
    })

    // Récupérer les images pour le produit
    const imageAssociations = await prisma.objectHasImage.findMany({
      where: {
        object_id: productId,
        type_object: 'PRODUIT',
      },
      include: {
        image: true,
      },
    })

    const produitWithImages = {
      ...produit,
      images: imageAssociations
        .filter(assoc => assoc.image)
        .map(assoc => ({
          id: assoc.image_id,
          url: `/api/images/${assoc.image_id}`,
          name: assoc.image?.name || '',
        })),
      mainImage: imageAssociations[0]?.image_id ? `/api/images/${imageAssociations[0].image_id}` : null,
    }

    return NextResponse.json(produitWithImages)
  } catch (error) {
    console.error("Error updating produit:", error)
    return NextResponse.json({ error: "Failed to update produit" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // Attendre la résolution des paramètres
    const params = await Promise.resolve(context.params)
    const productId = Number.parseInt(params.id)

    // Vérifier si le produit est utilisé dans des catalogues
    const catalogueDetails = await prisma.catalogueDetail.findFirst({
      where: { produit_id: productId },
    })

    if (catalogueDetails) {
      return NextResponse.json(
        { error: "Impossible de supprimer ce produit car il est utilisé dans un ou plusieurs catalogues" },
        { status: 400 }
      )
    }

    // Supprimer d'abord les entrées liées dans object_has_image
    await prisma.objectHasImage.deleteMany({
      where: {
        object_id: productId,
        type_object: 'PRODUIT'
      }
    })

    // Supprimer le produit
    await prisma.produit.delete({
      where: { produit_id: productId },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error deleting produit:", error)
    return NextResponse.json(
      { 
        error: "Failed to delete produit", 
        details: error?.message || 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
