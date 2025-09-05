"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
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
import { Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ImageUploadProps {
  onImageUploaded: (imageId: number) => void
  trigger?: React.ReactNode
}

export function ImageUpload({ onImageUploaded, trigger }: ImageUploadProps) {
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState("")
  const [uploading, setUploading] = useState(false)

  const handleUpload = async () => {
    if (!file || !name.trim()) {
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
      formData.append("file", file)
      formData.append("name", name.trim())

      const response = await fetch("/api/images/upload", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const image = await response.json()
        toast({
          title: "Succès",
          description: "Image uploadée avec succès",
        })
        onImageUploaded(image.image_id)
        setOpen(false)
        setFile(null)
        setName("")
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Upload Image
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload une Nouvelle Image</DialogTitle>
          <DialogDescription>Sélectionnez un fichier image à uploader</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file">Fichier Image *</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0]
                setFile(selectedFile || null)
                if (selectedFile && !name) {
                  setName(selectedFile.name.split(".")[0])
                }
              }}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Nom de l'image *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom de l'image"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="button" onClick={handleUpload} disabled={uploading}>
              {uploading ? "Upload..." : "Upload"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
