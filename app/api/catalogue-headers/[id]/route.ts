import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const { name, langage_id, ordre } = body

    const catalogueHeader = await prisma.catalogueHeader.update({
      where: { catalogue_header_id: id },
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

    return NextResponse.json(catalogueHeader)
  } catch (error) {
    console.error("Error updating catalogue header:", error)
    return NextResponse.json({ error: "Failed to update catalogue header" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    // Delete all related catalogue details first
    await prisma.catalogueDetail.deleteMany({
      where: { catalogue_header_id: id },
    })

    // Then delete the catalogue header
    await prisma.catalogueHeader.delete({
      where: { catalogue_header_id: id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting catalogue header:", error)
    return NextResponse.json({ error: "Failed to delete catalogue header" }, { status: 500 })
  }
}
