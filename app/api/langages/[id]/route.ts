import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const { name, code } = body

    const langage = await prisma.langage.update({
      where: { langage_id: id },
      data: {
        name,
        code,
      },
    })

    return NextResponse.json(langage)
  } catch (error) {
    console.error("Error updating langage:", error)
    return NextResponse.json({ error: "Failed to update langage" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    await prisma.langage.delete({
      where: { langage_id: id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting langage:", error)
    return NextResponse.json({ error: "Failed to delete langage" }, { status: 500 })
  }
}
