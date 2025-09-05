import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    await prisma.catalogueDetail.delete({
      where: { catalogue_detail_id: id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting catalogue detail:", error)
    return NextResponse.json({ error: "Failed to delete catalogue detail" }, { status: 500 })
  }
}
