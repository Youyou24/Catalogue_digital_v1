import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const catalogueHeaders = await prisma.catalogueHeader.findMany({
      include: {
        langage: {
          select: { name: true, code: true },
        },
        catalogue_details: {
          include: {
            produit: {
              select: { name: true, code: true, photo: true },
            },
            gamme: {
              select: { name: true, logo: true },
            },
          },
          orderBy: { ordre: "asc" },
        },
      },
      orderBy: [{ ordre: "asc" }, { name: "asc" }],
    })
    return NextResponse.json(catalogueHeaders)
  } catch (error) {
    console.error("Error fetching catalogue headers:", error)
    return NextResponse.json({ error: "Failed to fetch catalogue headers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, langage_id, ordre } = body

    const catalogueHeader = await prisma.catalogueHeader.create({
      data: {
        name,
        langage_id,
        ordre,
      },
      include: {
        langage: {
          select: { name: true, code: true },
        },
        catalogue_details: true,
      },
    })

    return NextResponse.json(catalogueHeader, { status: 201 })
  } catch (error) {
    console.error("Error creating catalogue header:", error)
    return NextResponse.json({ error: "Failed to create catalogue header" }, { status: 500 })
  }
}
