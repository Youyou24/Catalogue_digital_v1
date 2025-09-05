import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const { direction } = body

    // Get the current detail
    const currentDetail = await prisma.catalogueDetail.findUnique({
      where: { catalogue_detail_id: id },
    })

    if (!currentDetail) {
      return NextResponse.json({ error: "Detail not found" }, { status: 404 })
    }

    // Get all details for the same catalogue header, ordered by ordre
    const allDetails = await prisma.catalogueDetail.findMany({
      where: { catalogue_header_id: currentDetail.catalogue_header_id },
      orderBy: { ordre: "asc" },
    })

    const currentIndex = allDetails.findIndex((d) => d.catalogue_detail_id === id)

    if (direction === "up" && currentIndex > 0) {
      // Swap with previous item
      const prevDetail = allDetails[currentIndex - 1]
      const tempOrdre = currentDetail.ordre

      await prisma.catalogueDetail.update({
        where: { catalogue_detail_id: currentDetail.catalogue_detail_id },
        data: { ordre: prevDetail.ordre },
      })

      await prisma.catalogueDetail.update({
        where: { catalogue_detail_id: prevDetail.catalogue_detail_id },
        data: { ordre: tempOrdre },
      })
    } else if (direction === "down" && currentIndex < allDetails.length - 1) {
      // Swap with next item
      const nextDetail = allDetails[currentIndex + 1]
      const tempOrdre = currentDetail.ordre

      await prisma.catalogueDetail.update({
        where: { catalogue_detail_id: currentDetail.catalogue_detail_id },
        data: { ordre: nextDetail.ordre },
      })

      await prisma.catalogueDetail.update({
        where: { catalogue_detail_id: nextDetail.catalogue_detail_id },
        data: { ordre: tempOrdre },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error moving catalogue detail:", error)
    return NextResponse.json({ error: "Failed to move catalogue detail" }, { status: 500 })
  }
}
