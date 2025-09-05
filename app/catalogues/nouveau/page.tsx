"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, BookOpen } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Language {
  langage_id: number
  name: string
  code: string
}

export default function NouveauCataloguePage() {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [selectedLanguageId, setSelectedLanguageId] = useState<number | "">("")
  const [ordre, setOrdre] = useState<number | "">("")
  const [languages, setLanguages] = useState<Language[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Fetch languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch("/api/languages")
        if (response.ok) {
          const data = await response.json()
          setLanguages(data)
        }
      } catch (error) {
        console.error("Error fetching languages:", error)
        toast({
          title: "Erreur",
          description: "Impossible de charger les langues",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchLanguages()
  }, [toast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom du catalogue est requis",
        variant: "destructive",
      })
      return
    }

    if (!selectedLanguageId) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner une langue",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/catalogues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          langage_id: selectedLanguageId,
          ordre: ordre === "" ? null : ordre,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create catalogue")
      }

      toast({
        title: "Succès",
        description: "Catalogue créé avec succès",
      })

      router.push("/catalogues")
    } catch (error) {
      console.error("Error creating catalogue:", error)
      toast({
        title: "Erreur",
        description: "Impossible de créer le catalogue",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <div>Chargement...</div>
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold">Nouveau Catalogue</h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#008ea9]" />
              Informations du catalogue
            </CardTitle>
            <CardDescription>
              Créez un nouveau catalogue en spécifiant son nom et sa langue
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du catalogue *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Catalogue Produits 2024"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Langue *</Label>
              <Select
                value={selectedLanguageId.toString()}
                onValueChange={(value) => setSelectedLanguageId(Number(value))}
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="ordre">Ordre d'affichage</Label>
              <Input
                id="ordre"
                type="number"
                value={ordre}
                onChange={(e) => setOrdre(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Ex: 1, 2, 3..."
                min="1"
              />
              <p className="text-sm text-gray-500">
                Optionnel - Détermine l'ordre d'affichage des catalogues
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            disabled={isSaving}
            className="bg-[#008ea9] hover:bg-[#007a94]"
          >
            {isSaving ? "Création..." : "Créer le catalogue"}
          </Button>
        </div>
      </form>
    </div>
  )
}
