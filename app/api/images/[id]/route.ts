import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { unlink } from "fs/promises";
import { join } from "path";
import fs from "fs";
import path from "path";

// GET Image
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const imageId = parseInt(params.id, 10);
    if (isNaN(imageId)) return NextResponse.json({ error: "ID d'image invalide" }, { status: 400 });

    const image = await prisma.image.findUnique({ where: { image_id: imageId } });
    if (!image) return NextResponse.json({ error: "Image non trouvée" }, { status: 404 });

    const filePath = path.join(process.cwd(), "public", image.storage);

    if (!fs.existsSync(filePath)) return NextResponse.json({ error: "Fichier image non trouvé" }, { status: 404 });

    const imageBuffer = fs.readFileSync(filePath);
    const extension = path.extname(image.storage).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
    };

    return new Response(imageBuffer, {
      headers: {
        "Content-Type": mimeTypes[extension] || "application/octet-stream",
        "Content-Length": imageBuffer.length.toString(),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Erreur GET image:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération de l'image" }, { status: 500 });
  }
}

// DELETE Image
export async function DELETE(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    // Await pour extraire params.id correctement
    const params = await context.params;
    const imageId = parseInt(params.id, 10);

    if (isNaN(imageId)) return NextResponse.json({ error: "ID d'image invalide" }, { status: 400 });

    const image = await prisma.image.findUnique({ where: { image_id: imageId } });
    if (!image) return NextResponse.json({ error: "Image non trouvée" }, { status: 404 });

    const usageCount = await prisma.objectHasImage.count({ where: { image_id: imageId } });
    if (usageCount > 0) {
      return NextResponse.json({ error: "Impossible de supprimer : cette image est utilisée par d'autres objets" }, { status: 400 });
    }

    await prisma.image.delete({ where: { image_id: imageId } });

    if (image.storage.startsWith("/uploads/")) {
      try {
        await unlink(join(process.cwd(), "public", image.storage));
      } catch (err) {
        console.warn("Impossible de supprimer le fichier:", err);
      }
    }

    return NextResponse.json({ message: "Image supprimée avec succès" });
  } catch (error) {
    console.error("Erreur DELETE image:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression de l'image" }, { status: 500 });
  }
}
