import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const language = searchParams.get("language") || "FR"

    const catalogs = await prisma.catalogueHeader.findMany({
      where: {
        langage: {
          code: language,
        },
      },
      include: {
        langage: true,
      },
      orderBy: [{ ordre: "asc" }, { name: "asc" }],
    })

    return NextResponse.json(catalogs)
  } catch (error) {
    console.error("Error fetching catalogs:", error)
    return NextResponse.json({ error: "Failed to fetch catalogs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, langage_id, ordre } = body

    const catalog = await prisma.catalogueHeader.create({
      data: {
        name,
        langage_id,
        ordre,
      },
      include: {
        langage: true,
      },
    })

    return NextResponse.json(catalog, { status: 201 })
  } catch (error) {
    console.error("Error creating catalog:", error)
    return NextResponse.json({ error: "Failed to create catalog" }, { status: 500 })
  }
}
