import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type RequestBody = {
  image_id: number
  type: 'PRODUIT' | 'GAMME' | 'GROUPE'
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const objectId = parseInt(params.id)
    const { image_id, type } = (await request.json()) as RequestBody

    // Vérifier si l'image existe
    const image = await prisma.image.findUnique({
      where: { image_id },
    })

    if (!image) {
      return NextResponse.json(
        { error: "Image non trouvée" },
        { status: 404 }
      )
    }

    // Vérifier si l'objet existe
    let objectExists = false
    if (type === 'PRODUIT') {
      const produit = await prisma.produit.findUnique({
        where: { produit_id: objectId },
      })
      objectExists = !!produit
    } else if (type === 'GAMME') {
      const gamme = await prisma.gamme.findUnique({
        where: { gamme_id: objectId },
      })
      objectExists = !!gamme
    } else if (type === 'GROUPE') {
      const groupe = await prisma.groupe.findUnique({
        where: { groupe_id: objectId },
      })
      objectExists = !!groupe
    }

    if (!objectExists) {
      return NextResponse.json(
        { error: `${type} non trouvé` },
        { status: 404 }
      )
    }

    // Vérifier si l'association existe déjà
    const existingAssociation = await prisma.objectHasImage.findFirst({
      where: {
        object_id: objectId,
        type_object: type,
        image_id: image_id,
      },
    })

    if (existingAssociation) {
      return NextResponse.json(
        { error: "Cette image est déjà associée à cet objet" },
        { status: 400 }
      )
    }

    // Créer l'association
    const objectImage = await prisma.objectHasImage.create({
      data: {
        image_id,
        object_id: objectId,
        type_object: type,
      },
    })

    return NextResponse.json(objectImage)
  } catch (error) {
    console.error("Erreur lors de l'ajout de l'image à l'objet:", error)
    return NextResponse.json(
      { error: "Erreur lors de l'ajout de l'image à l'objet" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const objectId = parseInt(params.id)
    const { type } = (await request.json()) as { type: 'PRODUIT' | 'GAMME' | 'GROUPE' }

    // Supprimer toutes les associations d'images pour cet objet
    await prisma.objectHasImage.deleteMany({
      where: {
        object_id: objectId,
        type_object: type,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erreur lors de la suppression des images de l'objet:", error)
    return NextResponse.json(
      { error: "Erreur lors de la suppression des images de l'objet" },
      { status: 500 }
    )
  }
}
