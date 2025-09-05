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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Globe } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Langage {
  langage_id: number
  name: string
  code: string
}

export default function LanguesPage() {
  const [langages, setLangages] = useState<Langage[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingLangage, setEditingLangage] = useState<Langage | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
  })

  useEffect(() => {
    fetchLangages()
  }, [])

  const fetchLangages = async () => {
    try {
      const response = await fetch("/api/langages")
      if (response.ok) {
        const data = await response.json()
        setLangages(data)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les langues",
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
      code: formData.code.toUpperCase(),
    }

    try {
      const url = editingLangage ? `/api/langages/${editingLangage.langage_id}` : "/api/langages"
      const method = editingLangage ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: editingLangage ? "Langue modifiée avec succès" : "Langue créée avec succès",
        })
        fetchLangages()
        resetForm()
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder la langue",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (langage: Langage) => {
    setEditingLangage(langage)
    setFormData({
      name: langage.name,
      code: langage.code,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette langue ?")) return

    try {
      const response = await fetch(`/api/langages/${id}`, { method: "DELETE" })
      if (response.ok) {
        toast({
          title: "Succès",
          description: "Langue supprimée avec succès",
        })
        fetchLangages()
      } else {
        throw new Error("Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la langue",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({ name: "", code: "" })
    setEditingLangage(null)
    setIsDialogOpen(false)
  }

  const getLanguageFlag = (code: string) => {
    const flags: { [key: string]: string } = {
      FR: "🇫🇷",
      EN: "🇬🇧",
      ES: "🇪🇸",
      DE: "🇩🇪",
      IT: "🇮🇹",
      PT: "🇵🇹",
      NL: "🇳🇱",
      RU: "🇷🇺",
      ZH: "🇨🇳",
      JA: "🇯🇵",
      KO: "🇰🇷",
      AR: "🇸🇦",
    }
    return flags[code] || "🌐"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Chargement...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Langues</h1>
          <p className="text-muted-foreground">Gérez les langues disponibles pour vos catalogues</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Langue
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingLangage ? "Modifier la langue" : "Nouvelle langue"}</DialogTitle>
              <DialogDescription>
                {editingLangage ? "Modifiez les informations de la langue" : "Ajoutez une nouvelle langue"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nom de la langue</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ex: Français"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="code">Code langue (ISO 639-1)</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="ex: FR"
                    maxLength={10}
                    required
                  />
                  <p className="text-sm text-muted-foreground">Code à 2 lettres (FR, EN, ES, etc.)</p>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit">{editingLangage ? "Modifier" : "Créer"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Liste des langues
          </CardTitle>
          <CardDescription>
            {langages.length} langue{langages.length > 1 ? "s" : ""} disponible{langages.length > 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Drapeau</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Code</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {langages.map((langage) => (
                <TableRow key={langage.langage_id}>
                  <TableCell>
                    <div className="text-2xl">{getLanguageFlag(langage.code)}</div>
                  </TableCell>
                  <TableCell className="font-medium">{langage.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {langage.code}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(langage)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(langage.langage_id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {langages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Aucune langue trouvée. Ajoutez votre première langue.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
