"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Upload, LinkIcon, Trash2, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

interface ImageData {
  image_id: number
  name: string
  storage: string
}

export default function ImagesPage() {
  const { toast } = useToast()
  const [images, setImages] = useState<ImageData[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState<ImageData | null>(null)

  // Upload form state
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadName, setUploadName] = useState("")
  const [uploading, setUploading] = useState(false)

  // Link form state
  const [linkUrl, setLinkUrl] = useState("")
  const [linkName, setLinkName] = useState("")
  const [addingLink, setAddingLink] = useState(false)

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    try {
      const response = await fetch("/api/images")
      if (response.ok) {
        const data = await response.json()
        setImages(data)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les images",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!uploadFile || !uploadName.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier et entrer un nom",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", uploadFile)
      formData.append("name", uploadName.trim())

      const response = await fetch("/api/images/upload", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Image uploadée avec succès",
        })
        setUploadDialogOpen(false)
        setUploadFile(null)
        setUploadName("")
        fetchImages()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de l'upload")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible d'uploader l'image",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleLinkAdd = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!linkUrl.trim() || !linkName.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer une URL et un nom",
        variant: "destructive",
      })
      return
    }

    setAddingLink(true)

    try {
      const response = await fetch("/api/images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: linkName.trim(),
          storage: linkUrl.trim(),
        }),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Image ajoutée avec succès",
        })
        setLinkDialogOpen(false)
        setLinkUrl("")
        setLinkName("")
        fetchImages()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de l'ajout")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible d'ajouter l'image",
        variant: "destructive",
      })
    } finally {
      setAddingLink(false)
    }
  }

  const handleDelete = async (imageId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette image ?")) {
      return
    }

    try {
      const response = await fetch(`/api/images/${imageId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Image supprimée avec succès",
        })
        fetchImages()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de supprimer l'image",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bibliothèque d'Images</h1>
          <p className="text-gray-600 mt-2">Gérez vos images et médias</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#008ea9] hover:bg-[#007a94]">
                <Upload className="h-4 w-4 mr-2" />
                Upload Image
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload une Image</DialogTitle>
                <DialogDescription>Sélectionnez un fichier image à uploader</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleFileUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file">Fichier Image *</Label>
                  <Input
                    id="file"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      setUploadFile(file || null)
                      if (file && !uploadName) {
                        setUploadName(file.name.split(".")[0])
                      }
                    }}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="uploadName">Nom de l'image *</Label>
                  <Input
                    id="uploadName"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="Nom de l'image"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setUploadDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={uploading}>
                    {uploading ? "Upload..." : "Upload"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <LinkIcon className="h-4 w-4 mr-2" />
                Ajouter par Lien
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter une Image par Lien</DialogTitle>
                <DialogDescription>Ajoutez une image en utilisant son URL</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleLinkAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="linkUrl">URL de l'image *</Label>
                  <Input
                    id="linkUrl"
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkName">Nom de l'image *</Label>
                  <Input
                    id="linkName"
                    value={linkName}
                    onChange={(e) => setLinkName(e.target.value)}
                    placeholder="Nom de l'image"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setLinkDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={addingLink}>
                    {addingLink ? "Ajout..." : "Ajouter"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Images Grid */}
      {images.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune image</h3>
            <p className="text-gray-500 mb-4">Commencez par ajouter votre première image</p>
            <Button onClick={() => setUploadDialogOpen(true)} className="bg-[#008ea9] hover:bg-[#007a94]">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une image
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {images.map((image) => (
            <Card key={image.image_id} className="overflow-hidden">
              <div className="aspect-square relative bg-gray-100">
                <Image
                  src={image.storage || "/placeholder.svg"}
                  alt={image.name}
                  fill
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.src = "/image-placeholder.png"
                  }}
                />
              </div>
              <CardContent className="p-4">
                <h3 className="font-medium text-gray-900 mb-2 truncate">{image.name}</h3>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">
                    ID: {image.image_id}
                  </Badge>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => setPreviewImage(image)}>
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(image.image_id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewImage?.name}</DialogTitle>
          </DialogHeader>
          {previewImage && (
            <div className="relative aspect-square max-h-96">
              <Image
                src={previewImage.storage || "/placeholder.svg"}
                alt={previewImage.name}
                fill
                className="object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = "/image-preview.png"
                }}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
