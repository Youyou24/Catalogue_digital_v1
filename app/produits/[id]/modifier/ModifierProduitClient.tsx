"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { ImageUpload } from "@/components/image-upload"
import { Plus, Upload, Trash2, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type Gamme = {
  gamme_id: number
  name: string
}

type Groupe = {
  groupe_id: number
  groupename: string
}

type Image = {
  image_id: number
  name: string
  storage: string
}

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Translation {
  object_has_langage_id: number
  langage_id: number
  designation: string
  langage: Language
}

type Produit = {
  produit_id: number
  name: string
  code: string
  colisage: string | null
  dosage: string | null
  gamme_id: number | null
  groupe_id: number | null
  actif: boolean
  ordre: number | null
  photo: string | null
  gamme?: Gamme
  groupe?: Groupe
  object_images: {
    image: Image
  }[]
  image: Image
  translations: Translation[]
}

interface ModifierProduitClientProps {
  id: string
}

function ModifierProduitClient({ id }: ModifierProduitClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [produit, setProduit] = useState<Produit | null>(null)
  const [gammes, setGammes] = useState<Gamme[]>([])
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [images, setImages] = useState<Image[]>([])
  const [selectedImageIds, setSelectedImageIds] = useState<number[]>([])
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [languages, setLanguages] = useState<Language[]>([])
  const [baseLanguage, setBaseLanguage] = useState<Language | null>(null)
  const [translations, setTranslations] = useState<Translation[]>([])
  // Suppression de l'état newTranslation qui n'est plus utilisé
  // Les traductions sont gérées directement via le state translations

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    colisage: "",
    dosage: "",
    gamme_id: "none",
    groupe_id: "none",
    actif: true,
    ordre: "",
    image_id: "none",
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [produitRes, gammesRes, groupesRes, imagesRes, translationsRes, languagesRes] = await Promise.all([
          fetch(`/api/produits/${id}`).then(res => res.json()),
          fetch('/api/gammes').then(res => res.json()),
          fetch('/api/groupes').then(res => res.json()),
          fetch('/api/images').then(res => res.json()),
          fetch(`/api/translations?object_id=${id}&object_type=PRODUIT`).then(res => res.json()),
          fetch('/api/languages').then(res => res.json())
        ])
        
        // Mettre à jour la liste des langues
        if (languagesRes && !languagesRes.error) {
          setLanguages(languagesRes)
          const bl = languagesRes.find((l: any) => l.code === 'FR') || languagesRes[0] || null
          setBaseLanguage(bl)
        }

        if (produitRes.error) {
          throw new Error(produitRes.error)
        }

        setProduit(produitRes)
        setGammes(gammesRes)
        setGroupes(groupesRes)
        setImages(imagesRes)
        
        // Mettre à jour le formulaire avec les données du produit
        if (produitRes) {
          setFormData({
            name: produitRes.name || "",
            code: produitRes.code || "",
            colisage: produitRes.colisage || "",
            dosage: produitRes.dosage || "",
            gamme_id: produitRes.gamme_id?.toString() || "none",
            groupe_id: produitRes.groupe_id?.toString() || "none",
            ordre: produitRes.ordre?.toString() || "",
            actif: produitRes.actif,
            image_id: produitRes.image_id?.toString() || "none",
          })

          // Sélectionner la première image si disponible
          {
            const ids: number[] = []
            if (Array.isArray(produitRes.object_images)) {
              for (const oi of produitRes.object_images) {
                const id = oi?.image?.image_id
                if (id) ids.push(id)
              }
            }
            if (Array.isArray((produitRes as any).object_has_images)) {
              for (const oi of (produitRes as any).object_has_images) {
                const id = oi?.image?.image_id
                if (id) ids.push(id)
              }
            }
            if (Array.isArray((produitRes as any).images)) {
              for (const im of (produitRes as any).images) {
                const id = im?.id || im?.image_id
                if (id) ids.push(id)
              }
            }
            const uniqueIds = Array.from(new Set(ids))
            setSelectedImageIds(uniqueIds)
          }

          // Mettre à jour les traductions existantes en garantissant la présence de la langue principale
          if (translationsRes && !translationsRes.error) {
            const existingTranslations = translationsRes.map((t: any) => ({
              object_has_langage_id: t.object_has_langage_id || 0,
              langage_id: t.langage_id,
              designation: t.designation || "",
              langage: t.langage || { langage_id: t.langage_id, name: "", code: t.lang || "" }
            })) as Translation[]

            // Déterminer la langue principale (FR si présente, sinon première)
            const baseLang = (languagesRes || []).find((l: any) => l.code === 'FR') || (languagesRes || [])[0]
            if (baseLang) {
              const idx = existingTranslations.findIndex(tr => tr.langage_id === baseLang.langage_id)
              if (idx === -1) {
                existingTranslations.unshift({
                  object_has_langage_id: 0,
                  langage_id: baseLang.langage_id,
                  designation: produitRes.name || "",
                  langage: baseLang,
                })
              } else if (!existingTranslations[idx].designation) {
                existingTranslations[idx] = {
                  ...existingTranslations[idx],
                  designation: produitRes.name || existingTranslations[idx].designation,
                  langage: existingTranslations[idx].langage?.langage_id ? existingTranslations[idx].langage : baseLang,
                }
              }
            }

            setTranslations(existingTranslations)
          }
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error)
        toast({
          title: "Erreur",
          description: "Une erreur est survenue lors du chargement des données du produit.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, toast])

  // Fonctions pour gérer les traductions
  const handleAddTranslation = () => {
    const newTranslation: Translation = {
      object_has_langage_id: 0,
      langage_id: 0,
      designation: "",
      langage: { langage_id: 0, name: "", code: "" },
    }
    setTranslations([...translations, newTranslation])
  }

  const handleRemoveTranslation = (index: number) => {
    const baseLang = languages.find(l => l.code === 'FR') || languages[0]
    const tr = translations[index]
    if (baseLang && tr && (tr.langage?.langage_id === baseLang.langage_id || tr.langage_id === baseLang.langage_id)) {
      return
    }
    setTranslations(translations.filter((_, i) => i !== index))
  }

  const handleTranslationChange = (index: number, field: keyof Translation, value: any) => {
    const newTranslations = [...translations]
    if (!newTranslations[index]) {
      // Si la traduction n'existe pas encore, l'initialiser avec des valeurs par défaut
      newTranslations[index] = {
        object_has_langage_id: 0,
        langage_id: 0,
        designation: '',
        langage: { langage_id: 0, name: '', code: '' }
      }
    }
    
    // Mettre à jour la traduction
    newTranslations[index] = {
      ...newTranslations[index],
      [field]: value,
      // Mettre à jour également l'objet langage si on change l'ID de la langue
      ...(field === 'langage_id' && {
        langage: {
          ...newTranslations[index].langage,
          langage_id: value
        }
      })
    }
    
    setTranslations(newTranslations)
  }

  // Charger les langues disponibles
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch("/api/languages")
        if (response.ok) {
          const data = await response.json()
          setLanguages(data)
        }
      } catch (error) {
        console.error("Erreur lors du chargement des langues:", error)
      }
    }

    fetchLanguages()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await fetch(`/api/produits/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          gamme_id: formData.gamme_id === "none" ? null : parseInt(formData.gamme_id),
          groupe_id: formData.groupe_id === "none" ? null : parseInt(formData.groupe_id),
          ordre: formData.ordre ? parseInt(formData.ordre) : null,
          // Ne pas envoyer image_id s'il vaut "none"
          ...(formData.image_id !== "none" && { image_id: parseInt(formData.image_id) }),
          // Inclure les traductions
          translations: translations.map(t => ({
            langage_id: t.langage_id,
            designation: t.designation,
            object_has_langage_id: t.object_has_langage_id || undefined
          }))
        })
      })

      if (!response.ok) throw new Error("Erreur lors de la mise à jour du produit")

      // Mettre à jour l'image associée si nécessaire
      try {
        // Toujours supprimer les associations d'images existantes d'abord
        await fetch(`/api/objects/${id}/images`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "PRODUIT" }),
        });

        // Recréer toutes les associations sélectionnées
        for (const imgId of selectedImageIds) {
          await fetch(`/api/objects/${id}/images`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image_id: imgId, type: "PRODUIT" }),
          });
        }
      } catch (error) {
        console.error("Erreur lors de la mise à jour de l'image:", error);
        throw error;
      }

      // Mettre à jour les traductions
      await Promise.all(
        translations.map(translation => 
          fetch(`/api/translations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              object_id: id,
              object_type: 'PRODUIT',
              lang: translation.langage.code,
              field: 'name',
              value: translation.designation
            })
          })
        )
      )

      toast({
        title: "Succès",
        description: "Produit mis à jour avec succès",
      })

      // Rediriger vers la liste des produits après un court délai
      setTimeout(() => {
        router.push("/produits")
      }, 1000)
    } catch (error) {
      console.error("Erreur lors de la mise à jour du produit:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la mise à jour du produit",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!produit) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Produit non trouvé</h2>
        <p className="text-muted-foreground mt-2">Le produit demandé n'existe pas ou a été supprimé.</p>
        <Button className="mt-4" onClick={() => router.push('/produits')}>
          Retour à la liste des produits
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Modifier un produit</h1>
          <p className="text-muted-foreground">Modifiez les détails du produit ci-dessous.</p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Retour
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails du produit</CardTitle>
          <CardDescription>Modifiez les informations du produit.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du produit (désactivé)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    disabled
                    placeholder="Nom du produit"
                  />
                  <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">{baseLanguage?.code || '—'}</span>
                </div>
                <p className="text-xs text-muted-foreground">Modifiez le nom dans la section Traductions ci-dessous.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Code produit</Label>
                <Input
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="Code produit"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="colisage">Colisage</Label>
                <Input
                  id="colisage"
                  name="colisage"
                  value={formData.colisage}
                  onChange={handleChange}
                  placeholder="Ex: 12 pièces"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage</Label>
                <Input
                  id="dosage"
                  name="dosage"
                  value={formData.dosage}
                  onChange={handleChange}
                  placeholder="Ex: 500mg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gamme_id">Gamme</Label>
                <Select
                  value={formData.gamme_id}
                  onValueChange={(value) => handleSelectChange('gamme_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une gamme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune gamme</SelectItem>
                    {gammes.map((gamme) => (
                      <SelectItem key={gamme.gamme_id} value={gamme.gamme_id.toString()}>
                        {gamme.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="groupe_id">Groupe</Label>
                <Select
                  value={formData.groupe_id}
                  onValueChange={(value) => handleSelectChange('groupe_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un groupe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun groupe</SelectItem>
                    {groupes.map((groupe) => (
                      <SelectItem key={groupe.groupe_id} value={groupe.groupe_id.toString()}>
                        {groupe.groupename}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ordre">Ordre d'affichage</Label>
                <Input
                  id="ordre"
                  name="ordre"
                  type="number"
                  value={formData.ordre}
                  onChange={handleChange}
                  placeholder="Ordre d'affichage"
                />
              </div>

              <div className="space-y-2 flex items-center">
                <Switch
                  id="actif"
                  checked={formData.actif}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, actif: checked }))
                  }
                />
                <Label htmlFor="actif" className="ml-2">
                  Produit actif
                </Label>
              </div>

              <div className="space-y-2">
                <Label>Images du produit</Label>
                <div className="flex items-center gap-2">
                  <Select
                    onValueChange={(value) => {
                      if (value === 'none') return
                      const id = Number(value)
                      setSelectedImageIds((prev) => prev.includes(id) ? prev : [...prev, id])
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Ajouter une image existante" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Choisir...</SelectItem>
                      {images.map((image) => (
                        <SelectItem key={image.image_id} value={image.image_id.toString()}>
                          {image.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setShowImageUpload(true)}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
                <Dialog open={showImageUpload} onOpenChange={setShowImageUpload}>
                  <DialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowImageUpload(true)}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Téléverser une image
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Téléverser une image</DialogTitle>
                      <DialogDescription>
                        Sélectionnez une image à téléverser pour ce produit.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="image" className="text-right">
                          Fichier
                        </Label>
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                          className="col-span-3"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowImageUpload(false)}
                        >
                          Annuler
                        </Button>
                        <Button
                          type="button"
                          onClick={async () => {
                            if (!selectedFile) {
                              toast({
                                title: "Erreur",
                                description: "Veuillez sélectionner un fichier",
                                variant: "destructive",
                              })
                              return
                            }

                            try {
                              const formData = new FormData()
                              formData.append("file", selectedFile)
                              formData.append("name", selectedFile.name)

                              const response = await fetch("/api/images/upload", {
                                method: "POST",
                                body: formData,
                              })

                              if (response.ok) {
                                const newImage = await response.json()
                                setImages(prev => [...prev, newImage])
                                setSelectedImageIds((prev) => prev.includes(newImage.image_id) ? prev : [...prev, newImage.image_id])
                                setFormData(prev => ({
                                  ...prev,
                                  image_id: newImage.image_id.toString()
                                }))
                                setShowImageUpload(false)
                                toast({
                                  title: "Succès",
                                  description: "L'image a été téléversée avec succès",
                                })
                              } else {
                                throw new Error("Erreur lors du téléversement de l'image")
                              }
                            } catch (error) {
                              console.error("Erreur lors du téléversement:", error)
                              toast({
                                title: "Erreur",
                                description: "Une erreur est survenue lors du téléversement de l'image",
                                variant: "destructive",
                              })
                            }
                          }}
                        >
                          Téléverser
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {selectedImageIds.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {selectedImageIds.map((imgId) => (
                      <div key={imgId} className="relative w-32 h-32 border rounded-md overflow-hidden">
                        <img 
                          src={`/api/images/${imgId}`}
                          alt="Aperçu"
                          className="w-full h-full object-cover"
                        />
                        <Button 
                          type="button"
                          variant="ghost" 
                          size="icon" 
                          className="absolute top-1 right-1 h-6 w-6 rounded-full bg-white/80 hover:bg-white"
                          onClick={(e) => {
                            e.preventDefault()
                            setSelectedImageIds((prev) => prev.filter((id) => id !== imgId))
                          }}
                        >
                          <Trash2 className="h-3 w-3 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Traductions</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddTranslation}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter une traduction
                  </Button>
                </div>

                {translations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune traduction ajoutée</p>
                ) : (
                  translations.map((translation, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-end p-4 border rounded-lg">
                      <div className="col-span-4">
                        <Label htmlFor={`lang-${index}`}>Langue</Label>
                        <Select
                          value={translation?.langage_id?.toString() || ''}
                          onValueChange={(value) => handleTranslationChange(index, 'langage_id', parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner une langue" />
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((lang) => (
                              <SelectItem key={lang.langage_id} value={lang.langage_id.toString()}>
                                {lang.name} ({lang.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-7">
                        <Label htmlFor={`designation-${index}`}>Désignation</Label>
                        <Input
                          id={`designation-${index}`}
                          value={translation.designation}
                          onChange={(e) => handleTranslationChange(index, 'designation', e.target.value)}
                          placeholder="Nom du produit dans cette langue"
                          required
                        />
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveTranslation(index)}
                          className="text-destructive hover:text-destructive"
                          disabled={!!baseLanguage && (translation.langage?.langage_id === baseLanguage.langage_id || translation.langage_id === baseLanguage.langage_id)}
                          title={!!baseLanguage && (translation.langage?.langage_id === baseLanguage.langage_id || translation.langage_id === baseLanguage.langage_id) ? 'Langue principale non supprimable' : 'Supprimer'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/produits")}
                disabled={saving}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ModifierProduitClient
