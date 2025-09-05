"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { useRouter } from "next/navigation"
import { Plus, Trash2, Edit, Search, Layers } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"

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

interface Produit {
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
  gamme?: {
    gamme_id: number
    name: string
    translations: Translation[]
  }
  groupe?: {
    groupe_id: number
    groupename: string
    translations: Translation[]
  }
  translations: Translation[]
  object_has_images?: Array<{
    image: {
      image_id: number
      name: string
      storage: string
    }
  }>
}

interface Gamme {
  gamme_id: number
  name: string
  translations: Translation[]
}

interface Groupe {
  groupe_id: number
  groupename: string
  translations: Translation[]
}

export default function ProduitsPage() {
  const [produits, setProduits] = useState<Produit[]>([])
  const [languages, setLanguages] = useState<Language[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState("FR")
  const [gammes, setGammes] = useState<Gamme[]>([])
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduit, setEditingProduit] = useState<Produit | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    colisage: "",
    dosage: "",
    gamme_id: "0",
    groupe_id: "0",
    actif: true,
    ordre: "",
    photo: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const fetchGammes = async () => {
    try {
      const response = await fetch("/api/gammes")
      if (response.ok) {
        const data = await response.json()
        setGammes(data)
      }
    } catch (error) {
      console.error("Error fetching gammes:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les gammes",
        variant: "destructive",
      })
    }
  }

  const fetchGroupes = async () => {
    try {
      const response = await fetch("/api/groupes")
      if (response.ok) {
        const data = await response.json()
        setGroupes(data)
      }
    } catch (error) {
      console.error("Error fetching groupes:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les groupes",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    fetchLanguages()
  }, [])

  useEffect(() => {
    if (languages.length > 0) {
      fetchProduits()
      fetchGammes()
      fetchGroupes()
    } else {
      setLoading(false)
    }
  }, [selectedLanguage, languages])

  const fetchLanguages = async () => {
    try {
      console.log("Fetching languages...")
      const response = await fetch("/api/languages")
      console.log("Languages response:", response.status, response.statusText)
      
      if (response.ok) {
        const data = await response.json()
        console.log("Languages data:", data)
        setLanguages(data)
        const frenchLang = data.find((lang: Language) => lang.code === "FR")
        if (frenchLang) {
          setSelectedLanguage(frenchLang.code)
        } else if (data.length > 0) {
          setSelectedLanguage(data[0].code)
        }
      } else {
        console.error("Failed to fetch languages:", response.status, response.statusText)
        setLoading(false)
        toast({
          title: "Erreur",
          description: `Impossible de charger les langues (${response.status})`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching languages:", error)
      setLoading(false)
      toast({
        title: "Erreur",
        description: "Impossible de charger les langues",
        variant: "destructive",
      })
    }
  }

  const fetchProduits = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/produits?language=${selectedLanguage}`)
      if (response.ok) {
        const data = await response.json()
        setProduits(data)
      } else {
        throw new Error("Erreur lors du chargement des produits")
      }
    } catch (error) {
      console.error("Error:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les produits",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name: formData.name,
      code: formData.code,
      colisage: formData.colisage || null,
      dosage: formData.dosage || null,
      gamme_id: formData.gamme_id ? Number.parseInt(formData.gamme_id) : null,
      groupe_id: formData.groupe_id ? Number.parseInt(formData.groupe_id) : null,
      actif: formData.actif,
      ordre: formData.ordre ? Number.parseInt(formData.ordre) : null,
      photo: formData.photo || null,
    }

    try {
      const url = editingProduit ? `/api/produits/${editingProduit.produit_id}` : "/api/produits"
      const method = editingProduit ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: editingProduit ? "Produit modifié avec succès" : "Produit créé avec succès",
        })
        await fetchProduits()
        resetForm()
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le produit",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (produit: Produit) => {
    router.push(`/produits/${produit.produit_id}/modifier`)
  }

  // Supprimer la déclaration en double de router

  // Log pour déboguer le changement de langue
  useEffect(() => {
    console.log('Langue sélectionnée:', selectedLanguage);
    console.log('Produits:', produits);
    console.log('Langues disponibles:', languages);
  }, [selectedLanguage, produits, languages]);

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) return

    try {
      const response = await fetch(`/api/produits/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Produit supprimé avec succès",
        })
        await fetchProduits()
      } else {
        const error = await response.json()
        throw new Error(error.message || "Erreur lors de la suppression du produit")
      }
    } catch (error) {
      console.error("Erreur lors de la suppression du produit:", error)
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de supprimer le produit",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      colisage: "",
      dosage: "",
      gamme_id: "0", // Updated default value to be a non-empty string
      groupe_id: "0", // Updated default value to be a non-empty string
      actif: true,
      ordre: "",
      photo: "",
    })
    setEditingProduit(null)
    setIsDialogOpen(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  const filteredProduits = produits.filter((produit) => 
    produit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produit.code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen flex flex-col">
      <div className="space-y-6 flex-none w-full">
        {/* Header */}
        <div className="flex items-center justify-between w-full">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Catalogue des Produits</h1>
            <p className="text-gray-600 mt-2">Gérez vos produits</p>
          </div>
          <Link href="/produits/nouveau">
            <Button className="bg-[#008ea9] hover:bg-[#007a94]">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un produit
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Rechercher un produit..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="sm:w-48">
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((language) => (
                      <SelectItem key={language.langage_id} value={language.code}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{language.code}</Badge>
                          {language.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex-1 overflow-auto mt-6">
        {loading ? (
          <div className="space-y-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        ) : filteredProduits.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <Plus className="h-8 w-8" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "Aucun produit trouvé" : "Aucun produit"}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm
                  ? "Essayez de modifier votre recherche"
                  : "Commencez par créer votre premier produit"}
              </p>
              {!searchTerm && (
                <Link href="/produits/nouveau">
                  <Button className="bg-[#008ea9] hover:bg-[#007a94]">
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un produit
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProduits.map((produit) => (
              <Card key={produit.produit_id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-square bg-muted">
                  {(() => {
                    const storage = produit.object_has_images?.[0]?.image?.storage
                    const candidate = produit.photo || storage || ""
                    const resolved = candidate
                      ? (candidate.startsWith('http') || candidate.startsWith('/') ? candidate : `/uploads/${candidate}`)
                      : ""
                    return resolved ? (
                      <div className="relative w-full h-full">
                        <img
                          src={resolved}
                          alt={produit.name}
                          className="absolute inset-0 w-full h-full object-contain p-2"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            console.error(`Erreur de chargement de l'image: ${target.src}`);
                            target.onerror = null;
                            target.style.display = 'none';
                            const placeholder = target.parentElement?.querySelector('.image-placeholder') as HTMLElement;
                            if (placeholder) {
                              placeholder.style.display = 'flex';
                            }
                          }}
                          onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => {
                            const target = e.target as HTMLImageElement;
                            const placeholder = target.parentElement?.querySelector('.image-placeholder') as HTMLElement;
                            if (placeholder) {
                              placeholder.style.display = 'none';
                            }
                          }}
                        />
                        <div className="image-placeholder hidden w-full h-full items-center justify-center bg-muted absolute inset-0">
                          <Layers className="h-12 w-12 text-muted-foreground" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <Layers className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )
                  })()}
                  <div className="absolute top-2 right-2">
                    <Badge variant={produit.actif ? 'default' : 'secondary'} className="px-2 py-1 text-xs">
                      {produit.actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-lg line-clamp-1">{produit.name}</h3>
                      <span className="text-sm text-muted-foreground">{produit.code}</span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 h-10">
                      {produit.translations?.find((t) => t.langage.code === selectedLanguage)?.designation || 'Aucune description'}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {produit.gamme && (
                        <Badge variant="outline" className="text-xs">
                          {produit.gamme.translations?.find((t) => t.langage.code === selectedLanguage)?.designation || produit.gamme.name}
                        </Badge>
                      )}
                      {produit.groupe && (
                        <Badge variant="outline" className="text-xs">
                          {produit.groupe.translations?.find((t) => t.langage.code === selectedLanguage)?.designation || produit.groupe.groupename}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center pt-2 border-t mt-3">
                      <div className="text-sm space-x-2">
                        {produit.colisage && (
                          <span className="text-muted-foreground">{produit.colisage}</span>
                        )}
                        {produit.dosage && (
                          <span className="text-muted-foreground">• {produit.dosage}</span>
                        )}
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(produit)}
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Modifier</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(produit.produit_id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Supprimer</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
