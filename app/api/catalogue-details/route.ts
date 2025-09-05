import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { catalogue_header_id, produit_id, gamme_id, ordre } = body

    const catalogueDetail = await prisma.catalogueDetail.create({
      data: {
        catalogue_header_id,
        produit_id,
        gamme_id,
        ordre,
      },
      include: {
        produit: {
          select: { name: true, code: true, photo: true },
        },
        gamme: {
          select: { name: true, logo: true },
        },
      },
    })

    return NextResponse.json(catalogueDetail, { status: 201 })
  } catch (error) {
    console.error("Error creating catalogue detail:", error)
    return NextResponse.json({ error: "Failed to create catalogue detail" }, { status: 500 })
  }
}
