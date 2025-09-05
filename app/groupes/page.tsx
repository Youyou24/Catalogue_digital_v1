"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, Edit, Trash2, Users, Package, Image as ImageIcon, Layers, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Translation {
  object_has_langage_id: number
  designation: string
  langage: Language
}

interface Image {
  image_id: number
  name: string
  storage: string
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

export default function GroupesPage() {
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [languages, setLanguages] = useState<Language[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState<string>("FR")
  const [searchTerm, setSearchTerm] = useState<string>("")
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchLanguages()
  }, [])

  useEffect(() => {
    if (selectedLanguage) {
      fetchGroupes(selectedLanguage)
    }
  }, [selectedLanguage])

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

  const fetchGroupes = async (languageCode: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/groupes?language=${languageCode}`)
      if (response.ok) {
        const data = await response.json()
        setGroupes(data)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les groupes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (groupeId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce groupe ?")) {
      return
    }

    try {
      const response = await fetch(`/api/groupes/${groupeId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Groupe supprimé avec succès",
        })
        fetchGroupes(selectedLanguage)
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de supprimer le groupe",
        variant: "destructive",
      })
    }
  }

  const getDisplayName = (groupe: Groupe) => {
    console.log(`Groupe ${groupe.groupe_id}:`, {
      selectedLanguage,
      translations: groupe.translations,
      translationCodes: groupe.translations.map(t => t.langage.code)
    })
    const translation = groupe.translations.find((t) => t.langage.code === selectedLanguage)
    console.log(`Translation trouvée:`, translation)
    return translation ? translation.designation : groupe.groupename
  }

  const filteredGroupes = groupes.filter((groupe) => {
    const translation = groupe.translations.find(t => t.langage.code === selectedLanguage)
    const name = (translation?.designation || groupe.groupename || '').toLowerCase()
    return name.includes(searchTerm.toLowerCase())
  })

  const selectedLanguageName = languages.find((lang) => lang.code === selectedLanguage)?.name || selectedLanguage

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Groupes</h1>
          <p className="text-gray-600 mt-2">Gérez vos groupes de produits</p>
        </div>
        <Link href="/groupes/nouveau">
          <Button className="bg-[#008ea9] hover:bg-[#007a94]">
            <Plus className="h-4 w-4 mr-2" />
            Nouveau Groupe
          </Button>
        </Link>
      </div>

      {/* Barre de recherche et filtre de langue */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Rechercher un groupe..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-10"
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

{/* Groupes List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Groupes en {selectedLanguageName}</h2>
          <Badge variant="secondary">
            {filteredGroupes.length} groupe{filteredGroupes.length !== 1 ? "s" : ""}
          </Badge>
        </div>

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
        ) : filteredGroupes.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "Aucun groupe trouvé" : "Aucun groupe"}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm
                  ? "Essayez de modifier votre recherche"
                  : "Commencez par créer votre premier groupe"}
              </p>
              {!searchTerm && (
                <Link href="/groupes/nouveau">
                  <Button className="bg-[#008ea9] hover:bg-[#007a94]">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un groupe
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGroupes.map((groupe) => (
              <Card key={groupe.groupe_id} className="hover:shadow-md transition-shadow">
                <div className="relative h-48 bg-muted">
                  {groupe.images && groupe.images.length > 0 ? (
                    <div className="relative w-full h-full">
                      <img
                        src={groupe.images[0].image.storage.startsWith('http') 
                          ? groupe.images[0].image.storage 
                          : groupe.images[0].image.storage.startsWith('/uploads/')
                            ? groupe.images[0].image.storage
                            : `/uploads/${groupe.images[0].image.storage}`}
                        alt={getDisplayName(groupe)}
                        className="w-full h-full object-cover"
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
                          console.log(`Image chargée avec succès: ${target.src}`);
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
                  )}
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{getDisplayName(groupe)}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2">
                        <Badge variant={groupe.actif ? "default" : "secondary"}>
                          {groupe.actif ? "Actif" : "Inactif"}
                        </Badge>
                        {groupe.ordre && <span className="text-xs text-gray-500">Ordre: {groupe.ordre}</span>}
                      </CardDescription>
                    </div>
                    <Users className="h-5 w-5 text-[#008ea9]" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Package className="h-4 w-4" />
                      <span>
                        {groupe._count.produits} produit{groupe._count.produits !== 1 ? "s" : ""}
                      </span>
                    </div>

                    {groupe.images.length > 0 && (
                      <div className="text-sm text-gray-600">
                        📷 {groupe.images.length} image{groupe.images.length !== 1 ? "s" : ""}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Link href={`/groupes/${groupe.groupe_id}/modifier`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          <Edit className="h-4 w-4 mr-2" />
                          Modifier
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                        onClick={() => handleDelete(groupe.groupe_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
