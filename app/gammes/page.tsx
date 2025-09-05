"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Edit, Trash2, Image as ImageIcon, Layers } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Gamme {
  gamme_id: number
  name: string
  actif: boolean
  ordre: number | null
  logo: string | null
  _count: {
    produits: number
    images: number
  }
  object_images?: Array<{
    object_has_image_id: number
    image: {
      image_id: number
      name: string
      storage: string
    }
  }>
}

export default function GammesPage() {
  const { toast } = useToast()
  const [gammes, setGammes] = useState<Gamme[]>([])
  const [languages, setLanguages] = useState<Language[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState("FR")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLanguages()
  }, [])

  useEffect(() => {
    if (languages.length > 0) {
      fetchGammes()
    } else {
      // If no languages, still stop loading to show empty state
      setLoading(false)
    }
  }, [selectedLanguage, languages])

  // Add debug logging
  useEffect(() => {
    console.log("Component state:", { 
      loading, 
      languagesCount: languages.length, 
      gammesCount: gammes.length,
      selectedLanguage 
    })
  }, [loading, languages, gammes, selectedLanguage])

  const fetchLanguages = async () => {
    try {
      console.log("Fetching languages...")
      const response = await fetch("/api/languages")
      console.log("Languages response:", response.status, response.statusText)
      
      if (response.ok) {
        const data = await response.json()
        console.log("Languages data:", data)
        setLanguages(data)
        // Set default language to French if available
        const frenchLang = data.find((lang: Language) => lang.code === "FR")
        if (frenchLang) {
          setSelectedLanguage(frenchLang.code)
        } else if (data.length > 0) {
          setSelectedLanguage(data[0].code)
        }
      } else {
        console.error("Failed to fetch languages:", response.status, response.statusText)
        // Don't stop loading if languages fail - show empty state instead
        setLoading(false)
        toast({
          title: "Erreur",
          description: `Impossible de charger les langues (${response.status})`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching languages:", error)
      // Don't stop loading if languages fail - show empty state instead
      setLoading(false)
      toast({
        title: "Erreur",
        description: "Impossible de charger les langues",
        variant: "destructive",
      })
    }
  }

  const fetchGammes = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/gammes?language=${selectedLanguage}`)
      if (response.ok) {
        const data = await response.json()
        console.log("Gammes data:", data)
        setGammes(data)
      } else {
        console.error("Failed to fetch gammes:", response.status, response.statusText)
        toast({
          title: "Erreur",
          description: `Impossible de charger les gammes (${response.status})`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching gammes:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les gammes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (gammeId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette gamme ?")) {
      return
    }

    try {
      const response = await fetch(`/api/gammes/${gammeId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Gamme supprimée avec succès",
        })
        fetchGammes()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de supprimer la gamme",
        variant: "destructive",
      })
    }
  }

  const filteredGammes = gammes.filter((gamme) => gamme.name.toLowerCase().includes(searchTerm.toLowerCase()))

  if (loading) {
    return (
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
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gammes de Produits</h1>
          <p className="text-gray-600 mt-2">Gérez vos gammes de produits</p>
        </div>
        <Link href="/gammes/nouveau">
          <Button className="bg-[#008ea9] hover:bg-[#007a94]">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Gamme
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
                  placeholder="Rechercher une gamme..."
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

      {/* Gammes List */}
      {filteredGammes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <Plus className="h-8 w-8" />
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "Aucune gamme trouvée" : "Aucune gamme"}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm
                ? "Essayez de modifier votre recherche"
                : "Commencez par créer votre première gamme de produits"}
            </p>
            {!searchTerm && (
              <Link href="/gammes/nouveau">
                <Button className="bg-[#008ea9] hover:bg-[#007a94]">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer une gamme
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGammes.map((gamme) => (
            <Card key={gamme.gamme_id} className="hover:shadow-md transition-shadow">
              <div className="relative h-48 bg-muted">
                {(gamme.object_images && gamme.object_images.length > 0) || gamme.logo ? (
                  <div className="relative w-full h-full">
                    <img
                      src={gamme.object_images?.[0]?.image?.storage 
                        ? (gamme.object_images[0].image.storage.startsWith('http') 
                            ? gamme.object_images[0].image.storage 
                            : gamme.object_images[0].image.storage.startsWith('/uploads/')
                              ? gamme.object_images[0].image.storage
                              : `/uploads/${gamme.object_images[0].image.storage}`)
                        : gamme.logo?.startsWith('http') 
                          ? gamme.logo 
                          : gamme.logo?.startsWith('/uploads/')
                            ? gamme.logo
                            : gamme.logo
                              ? `/uploads/${gamme.logo}`
                              : ''}
                      alt={gamme.name}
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
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{gamme.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={gamme.actif ? "default" : "secondary"}>
                        {gamme.actif ? "Actif" : "Inactif"}
                      </Badge>
                      {gamme.ordre && <Badge variant="outline">Ordre: {gamme.ordre}</Badge>}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center justify-between">
                    <span>Produits:</span>
                    <Badge variant="outline">{gamme._count.produits}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Images:</span>
                    <div className="flex items-center gap-1">
                      <ImageIcon className="h-3 w-3" />
                      <Badge variant="outline">{gamme._count.images}</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <Link href={`/gammes/${gamme.gamme_id}/modifier`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(gamme.gamme_id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[#008ea9]">{gammes.length}</div>
              <div className="text-sm text-gray-600">Total gammes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{gammes.filter((g) => g.actif).length}</div>
              <div className="text-sm text-gray-600">Gammes actives</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {gammes.reduce((sum, g) => sum + g._count.produits, 0)}
              </div>
              <div className="text-sm text-gray-600">Total produits</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
