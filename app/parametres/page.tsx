"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Upload, Save, Eye, Trash2 } from "lucide-react"
import Image from "next/image"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"

export default function ParametresPage() {
  const [coverLogo, setCoverLogo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadCoverLogo()
  }, [])

  const loadCoverLogo = async () => {
    try {
      const response = await fetch('/api/settings/cover-logo')
      if (response.ok) {
        const data = await response.json()
        setCoverLogo(data.cover_logo)
      }
    } catch (error) {
      console.error('Erreur lors du chargement du logo:', error)
    }
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier image",
        variant: "destructive",
      })
      return
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5MB",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setCoverLogo(data.url)
        
        // Sauvegarder automatiquement le nouveau logo
        await saveCoverLogo(data.url)
        
        toast({
          title: "Succès",
          description: "Logo uploadé et sauvegardé avec succès",
        })
      } else {
        throw new Error('Erreur lors de l\'upload')
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'upload du logo",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const saveCoverLogo = async (logoUrl: string | null) => {
    try {
      const response = await fetch('/api/settings/cover-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cover_logo: logoUrl }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde')
      }
    } catch (error) {
      throw error
    }
  }

  const handleRemoveLogo = async () => {
    setLoading(true)
    try {
      setCoverLogo(null)
      await saveCoverLogo(null)
      
      toast({
        title: "Succès",
        description: "Logo supprimé avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de la suppression du logo",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-2">
            Gérez les paramètres globaux de l'application et le logo de page de garde des catalogues
          </p>
        </div>

        <div className="grid gap-6">
          {/* Logo de page de garde */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Logo de page de garde
              </CardTitle>
              <CardDescription>
                Ce logo sera affiché sur la page de garde lors de l'export des catalogues PDF
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col space-y-4">
                <Label htmlFor="cover-logo">Logo actuel</Label>
                
                {coverLogo ? (
                  <div className="relative w-64 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                    <Image
                      src={coverLogo}
                      alt="Logo de page de garde"
                      width={200}
                      height={100}
                      className="max-w-full max-h-full object-contain"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={handleDeleteClick}
                      disabled={loading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-64 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                    <div className="text-center">
                      <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">Aucun logo sélectionné</p>
                    </div>
                  </div>
                )}

                <div>
                  <Input
                    id="cover-logo"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading || loading}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formats acceptés: JPG, PNG, SVG. Taille max: 5MB
                  </p>
                  {uploading && (
                    <p className="text-xs text-blue-600 mt-1">
                      Upload en cours...
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <ConfirmationDialog
          open={showDeleteConfirm}
          onOpenChange={setShowDeleteConfirm}
          title="Supprimer le logo de page de garde"
          description="Êtes-vous sûr de vouloir supprimer ce logo ? Cette action est irréversible."
          confirmText="Supprimer"
          cancelText="Annuler"
          onConfirm={handleRemoveLogo}
          variant="destructive"
        />
      </div>
    </div>
  )
}
