import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const images = await prisma.image.findMany({
      orderBy: {
        name: "asc",
      },
    })

    return NextResponse.json(images)
  } catch (error) {
    console.error("Error fetching images:", error)
    return NextResponse.json({ error: "Failed to fetch images" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, storage } = await request.json()

    if (!name || !storage) {
      return NextResponse.json({ error: "Name and storage URL are required" }, { status: 400 })
    }

    const image = await prisma.image.create({
      data: {
        name: name.trim(),
        storage: storage.trim(),
      },
    })

    return NextResponse.json(image, { status: 201 })
  } catch (error) {
    console.error("Error creating image:", error)
    return NextResponse.json({ error: "Failed to create image" }, { status: 500 })
  }
}
