"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { ImageUpload } from "@/components/image-upload"

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Image {
  image_id: number
  name: string
  storage: string
}

interface Translation {
  object_has_langage_id?: number
  langage_id: number
  designation: string
  langage?: Language
}

interface GroupeImage {
  object_has_image_id: number
  image: Image
}

interface Groupe {
  groupe_id: number
  groupename: string
  actif: boolean
  ordre: number | null
  translations: Translation[]
  images: GroupeImage[]
  _count: {
    produits: number
  }
}

export default function ModifierGroupePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { toast } = useToast()
  const resolvedParams = React.use(params)
  const groupeId = Number.parseInt(resolvedParams.id)

  const [groupe, setGroupe] = useState<Groupe | null>(null)
  const [groupename, setGroupename] = useState("")
  const [actif, setActif] = useState(true)
  const [ordre, setOrdre] = useState<number | "">("")
  const [selectedImageId, setSelectedImageId] = useState<number | "">("")
  const [translations, setTranslations] = useState<Translation[]>([])

  const [languages, setLanguages] = useState<Language[]>([])
  const [images, setImages] = useState<Image[]>([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    fetchGroupe()
    fetchLanguages()
    fetchImages()
  }, [groupeId])

  const fetchGroupe = async () => {
    try {
      const response = await fetch(`/api/groupes/${groupeId}`)
      if (response.ok) {
        const data = await response.json()
        setGroupe(data)
        setGroupename(data.groupename)
        setActif(data.actif)
        setOrdre(data.ordre || "")
        setSelectedImageId(data.images.length > 0 ? data.images[0].image.image_id : null)
        setTranslations(data.translations || [])
      } else {
        toast({
          title: "Erreur",
          description: "Groupe non trouvé",
          variant: "destructive",
        })
        router.push("/groupes")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger le groupe",
        variant: "destructive",
      })
    } finally {
      setInitialLoading(false)
    }
  }

  const fetchLanguages = async () => {
    try {
      const response = await fetch("/api/languages")
      if (response.ok) {
        const data = await response.json()
        setLanguages(data)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les langues",
        variant: "destructive",
      })
    }
  }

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
    }
  }

  const addTranslation = () => {
    setTranslations([...translations, { langage_id: 0, designation: "" }])
  }

  const updateTranslation = (index: number, field: keyof Translation, value: string | number) => {
    const updated = [...translations]
    updated[index] = { ...updated[index], [field]: value }
    setTranslations(updated)
  }

  const removeTranslation = (index: number) => {
    setTranslations(translations.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!groupename.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom du groupe est requis",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/groupes/${groupeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          groupename: groupename.trim(),
          actif,
          ordre: ordre === "" ? null : Number(ordre),
          imageId: selectedImageId === null ? null : Number(selectedImageId),
          translations: translations.filter((t) => t.langage_id > 0 && t.designation.trim()),
        }),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Groupe modifié avec succès",
        })
        router.push("/groupes")
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de la modification")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de modifier le groupe",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleImageUploaded = (imageId: number) => {
    setSelectedImageId(imageId)
    fetchImages() // Refresh the images list
  }

  if (initialLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  if (!groupe) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Groupe non trouvé</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/groupes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Modifier le Groupe</h1>
          <p className="text-gray-600 mt-2">Modifier les informations du groupe "{groupe.groupename}"</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Informations de base</CardTitle>
            <CardDescription>Modifiez les informations principales du groupe</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="groupename">Nom du groupe *</Label>
                <Input
                  id="groupename"
                  value={groupename}
                  onChange={(e) => setGroupename(e.target.value)}
                  placeholder="Entrez le nom du groupe"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ordre">Ordre d'affichage</Label>
                <Input
                  id="ordre"
                  type="number"
                  value={ordre}
                  onChange={(e) => setOrdre(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="Ordre (optionnel)"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch id="actif" checked={actif} onCheckedChange={setActif} />
              <Label htmlFor="actif">Groupe actif</Label>
            </div>

            {groupe._count.produits > 0 && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Ce groupe contient {groupe._count.produits} produit{groupe._count.produits !== 1 ? "s" : ""}.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Image Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Image (optionnel)
              <ImageUpload
                onImageUploaded={handleImageUploaded}
                trigger={
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Upload Nouvelle Image
                  </Button>
                }
              />
            </CardTitle>
            <CardDescription>Sélectionnez une image pour ce groupe ou uploadez-en une nouvelle</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedImageId === null ? "0" : selectedImageId.toString()}
              onValueChange={(value) => setSelectedImageId(value === "0" ? "" : Number(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une image (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Aucune image</SelectItem>
                {images.map((image) => (
                  <SelectItem key={image.image_id} value={image.image_id.toString()}>
                    {image.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Translations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Traductions
              <Button type="button" variant="outline" size="sm" onClick={addTranslation}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une traduction
              </Button>
            </CardTitle>
            <CardDescription>Modifiez les traductions pour d'autres langues</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {translations.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Aucune traduction ajoutée</p>
            ) : (
              translations.map((translation, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      value={translation.langage_id.toString()}
                      onValueChange={(value) => updateTranslation(index, "langage_id", Number(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une langue" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((language) => (
                          <SelectItem key={language.langage_id} value={language.langage_id.toString()}>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{language.code}</Badge>
                              {language.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      value={translation.designation}
                      onChange={(e) => updateTranslation(index, "designation", e.target.value)}
                      placeholder="Nom traduit"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeTranslation(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={loading} className="bg-[#008ea9] hover:bg-[#007a94]">
            {loading ? "Modification..." : "Modifier le groupe"}
          </Button>
          <Link href="/groupes">
            <Button type="button" variant="outline">
              Annuler
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
