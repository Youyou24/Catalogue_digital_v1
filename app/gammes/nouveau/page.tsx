"use client"

import type React from "react"

import { useState, useEffect } from "react"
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
import { ImageUpload } from "@/components/image-upload"
import Link from "next/link"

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
  langage_id: number
  designation: string
}

export default function NouvelleGammePage() {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [actif, setActif] = useState(true)
  const [ordre, setOrdre] = useState<number | "">("")
  const [logo, setLogo] = useState("")
  const [selectedImageId, setSelectedImageId] = useState<number | "">("0")
  const [translations, setTranslations] = useState<Translation[]>([])

  const [languages, setLanguages] = useState<Language[]>([])
  const [images, setImages] = useState<Image[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchLanguages()
    fetchImages()
  }, [])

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

  const handleImageUploaded = (imageId: number) => {
    setSelectedImageId(imageId)
    fetchImages()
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

    if (!name.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom de la gamme est requis",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/gammes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          actif,
          ordre: ordre === "" ? null : Number(ordre),
          logo: logo.trim() || null,
          imageId: selectedImageId === "0" ? null : Number(selectedImageId),
          translations: translations.filter((t) => t.langage_id > 0 && t.designation.trim()),
        }),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Gamme créée avec succès",
        })
        router.push("/gammes")
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de la création")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de créer la gamme",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/gammes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Gamme</h1>
          <p className="text-gray-600 mt-2">Créer une nouvelle gamme de produits</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Informations de base</CardTitle>
            <CardDescription>Définissez les informations principales de la gamme</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la gamme *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Entrez le nom de la gamme"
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

            <div className="space-y-2">
              <Label htmlFor="logo">Logo URL (optionnel)</Label>
              <Input id="logo" value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="URL du logo" />
            </div>

            <div className="flex items-center space-x-2">
              <Switch id="actif" checked={actif} onCheckedChange={setActif} />
              <Label htmlFor="actif">Gamme active</Label>
            </div>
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
                  <Button type="button" variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Upload Nouvelle Image
                  </Button>
                }
              />
            </CardTitle>
            <CardDescription>Sélectionnez une image pour cette gamme ou uploadez-en une nouvelle</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedImageId.toString()}
              onValueChange={(value) => setSelectedImageId(value === "" ? "0" : Number(value))}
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
            {selectedImageId !== "0" && (
              <div className="mt-3">
                <div className="relative w-32 h-32 border rounded-md overflow-hidden">
                  <img
                    src={`/api/images/${selectedImageId}`}
                    alt="Aperçu"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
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
            <CardDescription>Ajoutez des traductions pour d'autres langues</CardDescription>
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
            {loading ? "Création..." : "Créer la gamme"}
          </Button>
          <Link href="/gammes">
            <Button type="button" variant="outline">
              Annuler
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
