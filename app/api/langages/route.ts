import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const langages = await prisma.langage.findMany({
      orderBy: { name: "asc" },
    })
    return NextResponse.json(langages)
  } catch (error) {
    console.error("Error fetching langages:", error)
    return NextResponse.json({ error: "Failed to fetch langages" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, code } = body

    const langage = await prisma.langage.create({
      data: {
        name,
        code,
      },
    })

    return NextResponse.json(langage, { status: 201 })
  } catch (error) {
    console.error("Error creating langage:", error)
    return NextResponse.json({ error: "Failed to create langage" }, { status: 500 })
  }
}
