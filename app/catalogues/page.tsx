"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, BookOpen, Printer } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Catalog {
  catalogue_header_id: number
  name: string
  langage_id: number
  ordre: number | null
  langage: Language
}

export default function CataloguesPage() {
  const router = useRouter()
  const [catalogs, setCatalogs] = useState<Catalog[]>([])
  const [languages, setLanguages] = useState<Language[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState<string>("FR")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Fetch languages on component mount
  useEffect(() => {
    fetchLanguages()
  }, [])

  // Fetch catalogs when language changes
  useEffect(() => {
    if (selectedLanguage) {
      fetchCatalogs(selectedLanguage)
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

  const fetchCatalogs = async (languageCode: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/catalogues?language=${languageCode}`)
      if (response.ok) {
        const data = await response.json()
        setCatalogs(data)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les catalogues",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (catalogId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce catalogue ?")) {
      return
    }

    try {
      const response = await fetch(`/api/catalogues/${catalogId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Catalogue supprimé avec succès",
        })
        fetchCatalogs(selectedLanguage)
      } else {
        throw new Error("Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le catalogue",
        variant: "destructive",
      })
    }
  }

  const selectedLanguageName = languages.find((lang) => lang.code === selectedLanguage)?.name || selectedLanguage

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Catalogues</h1>
          <p className="text-gray-600 mt-2">Gérez vos catalogues par langue</p>
        </div>
        <Button 
          className="bg-[#008ea9] hover:bg-[#007a94]"
          onClick={() => router.push('/catalogues/nouveau')}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouveau Catalogue
        </Button>
      </div>

      {/* Language Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#008ea9]" />
            Sélection de la langue
          </CardTitle>
          <CardDescription>Choisissez la langue pour afficher les catalogues correspondants</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Sélectionner une langue" />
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
            <div className="text-sm text-gray-600">
              Langue sélectionnée: <span className="font-medium">{selectedLanguageName}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Catalogs List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Catalogues en {selectedLanguageName}</h2>
          <Badge variant="secondary">
            {catalogs.length} catalogue{catalogs.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : catalogs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun catalogue trouvé</h3>
              <p className="text-gray-600 text-center mb-4">
                Il n'y a pas encore de catalogue pour la langue {selectedLanguageName}.
              </p>
              <Button 
                className="bg-[#008ea9] hover:bg-[#007a94]"
                onClick={() => router.push('/catalogues/nouveau')}
              >
                <Plus className="h-4 w-4 mr-2" />
                Créer le premier catalogue
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {catalogs.map((catalog) => (
              <Card key={catalog.catalogue_header_id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{catalog.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2">
                        <Badge variant="outline">{catalog.langage.code}</Badge>
                        {catalog.ordre && <span className="text-xs text-gray-500">Ordre: {catalog.ordre}</span>}
                      </CardDescription>
                    </div>
                    <BookOpen className="h-5 w-5 text-[#008ea9]" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={() => router.push(`/catalogues/${catalog.catalogue_header_id}`)}>
                      <BookOpen className="h-4 w-4 mr-2" />
                      Voir
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={() => router.push(`/catalogues/${catalog.catalogue_header_id}`)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                      onClick={() => handleDelete(catalog.catalogue_header_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
