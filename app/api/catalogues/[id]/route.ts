import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const catalogId = Number.parseInt(params.id)

    // First delete related catalog details
    await prisma.catalogueDetail.deleteMany({
      where: {
        catalogue_header_id: catalogId,
      },
    })

    // Then delete the catalog header
    await prisma.catalogueHeader.delete({
      where: {
        catalogue_header_id: catalogId,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting catalog:", error)
    return NextResponse.json({ error: "Failed to delete catalog" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const catalogId = Number.parseInt(params.id)
    const body = await request.json()
    const { name, langage_id, ordre } = body

    const catalog = await prisma.catalogueHeader.update({
      where: {
        catalogue_header_id: catalogId,
      },
      data: {
        name,
        langage_id,
        ordre,
      },
      include: {
        langage: true,
      },
    })

    return NextResponse.json(catalog)
  } catch (error) {
    console.error("Error updating catalog:", error)
    return NextResponse.json({ error: "Failed to update catalog" }, { status: 500 })
  }
}
