import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const { name, langage_id, items } = await request.json()

    if (!name || !langage_id || !items) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create catalogue header
    const catalogueHeader = await prisma.catalogueHeader.create({
      data: {
        name,
        langage_id,
        ordre: 1,
      },
    })

    // Create catalogue details
    const catalogueDetails = await Promise.all(
      items.map((item: any, index: number) => {
        return prisma.catalogueDetail.create({
          data: {
            catalogue_header_id: catalogueHeader.catalogue_header_id,
            produit_id: item.type === "produit" ? item.id : null,
            gamme_id: item.type === "gamme" ? item.id : null,
            ordre: index + 1,
          },
        })
      }),
    )

    return NextResponse.json(
      {
        catalogueHeader,
        catalogueDetails,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error saving catalogue:", error)
    return NextResponse.json({ error: "Failed to save catalogue" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const catalogueId = searchParams.get("catalogueId")

    if (!catalogueId) {
      return NextResponse.json({ error: "Catalogue ID required" }, { status: 400 })
    }

    let catalogue = await prisma.catalogueHeader.findUnique({
      where: {
        catalogue_header_id: Number.parseInt(catalogueId),
      },
      include: {
        langage: true,
        catalogue_details: {
          include: {
            produit: {
              select: {
                produit_id: true,
                name: true,
                code: true,
                dosage: true,
                colisage: true,
                photo: true,
                gamme_id: true,
                gamme: {
                  select: { gamme_id: true, name: true, logo: true },
                },
              },
            },
            gamme: {
              select: {
                gamme_id: true,
                name: true,
                logo: true,
                produits: {
                  select: {
                    produit_id: true,
                    name: true,
                    code: true,
                    dosage: true,
                    colisage: true,
                    photo: true,
                    gamme_id: true
                  },
                },
              },
            },
          },
          orderBy: { ordre: "asc" },
        },
      },
    })

    // Enrichir les produits sans photo à partir de objectHasImage (batch)
    if (catalogue) {
      const productIds: number[] = []
      for (const d of catalogue.catalogue_details) {
        if (d.produit && (!d.produit.photo || d.produit.photo === '')) {
          productIds.push(d.produit.produit_id)
        }
        if (d.gamme && Array.isArray(d.gamme.produits)) {
          for (const p of d.gamme.produits) {
            if (!p.photo || p.photo === '') productIds.push(p.produit_id)
          }
        }
      }
      if (productIds.length > 0) {
        const links = await prisma.objectHasImage.findMany({
          where: { object_id: { in: productIds }, type_object: 'PRODUIT' },
          include: { image: true },
          orderBy: { object_has_image_id: 'asc' },
        })
        const idToPhoto = new Map<number, string>()
        for (const l of links) {
          if (!idToPhoto.has(l.object_id) && l.image?.storage) {
            const s = l.image.storage
            idToPhoto.set(l.object_id, s.startsWith('http') || s.startsWith('/') ? s : `/uploads/${s}`)
          }
        }
        // Injecter les photos
        catalogue = {
          ...catalogue,
          catalogue_details: catalogue.catalogue_details.map((d) => {
            const prod = d.produit
            const gamme = d.gamme
            return {
              ...d,
              produit: prod ? { ...prod, photo: prod.photo || idToPhoto.get(prod.produit_id) || null } : null,
              gamme: gamme
                ? {
                    ...gamme,
                    produits: Array.isArray(gamme.produits)
                      ? gamme.produits.map((p) => ({
                          ...p,
                          photo: p.photo || idToPhoto.get(p.produit_id) || null,
                        }))
                      : [],
                  }
                : null,
            }
          }),
        }
      }
    }

    return NextResponse.json(catalogue)
  } catch (error) {
    console.error("Error fetching catalogue:", error)
    return NextResponse.json({ error: "Failed to fetch catalogue" }, { status: 500 })
  }
}
