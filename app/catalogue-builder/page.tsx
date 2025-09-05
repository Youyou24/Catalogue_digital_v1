"use client"

import { useState, useEffect, useCallback } from "react"
import { DragDropContext, Droppable, Draggable, DropResult, DroppableProvided, DraggableProvided, DraggableStateSnapshot, DroppableStateSnapshot } from "@hello-pangea/dnd"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"
import { Grip, Plus, Trash2, ChevronLeft, ChevronRight, Search, Save, Printer } from "lucide-react"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { CataloguePDFExport } from "@/components/catalogue-pdf-export"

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

interface Groupe {
  groupe_id: number
  groupename: string
  images: { image: Image }[]
  _count: { produits: number }
}

interface GammeImage {
  image_id: number
  object_has_image_id: number
  object_id: number
  type_object: string
  image: Image
}

interface StrictGamme {
  gamme_id: number
  name: string
  groupe_id?: number
  images: { image: Image }[]
  object_images: GammeImage[]
  image: Image
  _count: { produits: number }
}

interface Produit {
  produit_id: number
  name: string
  code: string
  gamme_id?: number
  colisage?: string
  dosage?: string
  images: { image: Image }[]
}

interface StrictCatalogueItem {
  id: string;
  type: 'groupe' | 'gamme' | 'produit';
  data: Groupe | StrictGamme | Produit;
}

// Type guards améliorés
const isGroupe = (item: Groupe | StrictGamme | Produit): item is Groupe => {
  return 'groupename' in item;
};

const isStrictGamme = (item: any): item is StrictGamme => {
  return item && typeof item.gamme_id === 'number' && 
         typeof item.name === 'string';
};

const isProduit = (item: Groupe | StrictGamme | Produit): item is Produit => {
  return 'name' in item && 'produit_id' in item;
};

// Accès sécurisé aux propriétés
const getSafeId = (item: StrictGamme): number => item.gamme_id;

const getSafeName = (item: Groupe | StrictGamme | Produit): string => {
  if ('groupename' in item) return item.groupename;
  return item.name;
};

const getSafeCount = (item: { _count?: { produits?: number } }): number => {
  return item._count?.produits ?? 0;
};

const asStrictGamme = (data: any): StrictGamme => ({
  gamme_id: data.gamme_id ?? 0,
  name: data.name,
  groupe_id: data.groupe_id,
  images: data.images || [],
  object_images: data.object_images || [],
  image: data.image || { image_id: 0, name: '', storage: '' },
  _count: data._count || { produits: 0 }
});

// Fonction de conversion sécurisée vers number
const toNumber = (value: string | number | null | undefined): number => {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  const num = parseInt(value.toString(), 10);
  return isNaN(num) ? 0 : num;
};

const createCompleteGamme = (data: {
  gamme_id?: number | string | null
  name: string
  images?: { image: Image }[]
  object_images?: GammeImage[]
}): StrictGamme => ({
  gamme_id: toNumber(data.gamme_id),
  name: data.name,
  images: data.images || [],
  object_images: data.object_images || [],
  groupe_id: undefined,
  image: { image_id: 0, name: '', storage: '' },
  _count: { produits: 0 }
});

type GammeSection = {
  gamme: StrictCatalogueItem
  produits: StrictCatalogueItem[]
}

const createSafeSections = (items: StrictCatalogueItem[], gammesList: StrictGamme[] = []) => {
  const safeMap = new Map<number | string, GammeSection>()
  const processedGammes = new Set<number | string>()

  // D'abord traiter les gammes
  items.forEach(item => {
    if (item.type === 'gamme' && isStrictGamme(item.data)) {
      const gammeId = toNumber(item.data.gamme_id)
      if (!processedGammes.has(gammeId)) {
        safeMap.set(gammeId, {
          gamme: item,
          produits: []
        })
        processedGammes.add(gammeId)
      }
    }
  })

  // Ensuite traiter les produits
  items.forEach(item => {
    if (item.type === 'produit') {
      const produit = item.data as Produit
      const gammeId = produit.gamme_id ?? 0
      const gammeKey = gammeId === 0 ? 'sans-gamme' : gammeId

      if (!safeMap.has(gammeKey)) {
        // Si la gamme n'existe pas, on la crée
        const gammeData = gammeId === 0 
? createCompleteGamme({ gamme_id: 0, name: 'Produits sans gamme' })
          : gammesList.find((g: StrictGamme) => g.gamme_id === gammeId) || 
            createCompleteGamme({ 
              gamme_id: gammeId, 
              name: gammesList.find(g => g.gamme_id === gammeId)?.name || `Gamme #${gammeId}`,
              images: []
            })

        if (gammeData) {
          safeMap.set(gammeKey, {
            gamme: {
              id: `gamme-${gammeKey}`,
              type: 'gamme',
              data: gammeData
            },
            produits: [item]
          })
        }
      } else {
        const existingGamme = safeMap.get(gammeKey)
        if (existingGamme) {
          existingGamme.produits.push(item)
          safeMap.set(gammeKey, existingGamme)
        }
      }
    }
  })

  // Ne retourner que les sections avec des produits
  return Array.from(safeMap.values()).filter(
    section => section.produits.length > 0
  )
}

// Helper de conversion type-safe
type NumericId = number;

const toNumericId = (value: string | number | null | undefined): NumericId => {
  if (typeof value === 'string') {
    const num = parseInt(value);
    return isNaN(num) ? 0 : num;
  }
  return value ?? 0;
};

// Remplacer le type flexible par un type strict
type StrictGammeId = NumericId;

const toStrictGammeId = (id: string | number | undefined | null): StrictGammeId => {
  return toNumericId(id);
};

const ensureNumber = (id: string | number): StrictGammeId => {
  return toNumericId(id);
};

export default function CatalogueBuilderPage() {
  const [languages, setLanguages] = useState<Language[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState<string>("FR")
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [gammes, setGammes] = useState<StrictGamme[]>([])
  const [filteredGammes, setFilteredGammes] = useState<StrictGamme[]>([])
  const [produits, setProduits] = useState<Produit[]>([])
  const [catalogueItems, setCatalogueItems] = useState<StrictCatalogueItem[]>([])
  const [catalogueName, setCatalogueName] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [selectedGroupe, setSelectedGroupe] = useState<number | null>(null)
  const [selectedGamme, setSelectedGamme] = useState<StrictGammeId>(0)
  const [selectedGammeProduits, setSelectedGammeProduits] = useState<Produit[]>([])
  const [loading, setLoading] = useState(true)
  const [showPreview, setShowPreview] = useState(false)
  const [currentView, setCurrentView] = useState<'groupes' | 'gammes' | 'produits'>('groupes')
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean
    item: StrictCatalogueItem | null
    isLastProduct: boolean
  }>({ show: false, item: null, isLastProduct: false })
  const { toast } = useToast()
  
  // Fonction pour vérifier si un produit est déjà dans le builder
  const isProduitInBuilder = useCallback((produitId: number): boolean => {
    const isInBuilder = catalogueItems.some(
      item => item.type === 'produit' && (item.data as Produit).produit_id === produitId
    )
    console.log(`Vérification produit ${produitId} dans le builder:`, isInBuilder)
    return isInBuilder
  }, [catalogueItems])
  
  // Fonction pour forcer le rafraîchissement de l'état des produits
  const [refreshKey, setRefreshKey] = useState(0)
  const refreshProduits = useCallback(() => {
    setRefreshKey(prev => prev + 1)
  }, [])

  useEffect(() => {
    loadLanguages()
    loadGroupes()
  }, [])

  useEffect(() => {
    if (selectedLanguage) {
      loadGroupes()
      // Reset selections when language changes
      setSelectedGroupe(null)
      setSelectedGamme(0)
      setCurrentView('groupes')
      setGammes([])
      setProduits([])
    }
  }, [selectedLanguage])

  useEffect(() => {
    if (selectedGroupe) {
      loadGammes()
      setSelectedGamme(0)
      setProduits([])
      setCurrentView('gammes')
    }
  }, [selectedGroupe, selectedLanguage])

  useEffect(() => {
    if (selectedGamme) {
      loadProduits()
      setCurrentView('produits')
    }
  }, [selectedGamme, selectedLanguage])

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredGammes(gammes);
      return;
    }

    const filtered = gammes.filter((gamme: StrictGamme) =>
      gamme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gamme.gamme_id.toString().includes(searchTerm)
    );
    setFilteredGammes(filtered);
  }, [searchTerm, gammes]);

  const loadLanguages = async () => {
    try {
      const response = await fetch("/api/languages")
      const data = await response.json()
      setLanguages(data)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les langues",
        variant: "destructive",
      })
    }
  }

  const loadGroupes = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/groupes?language=${selectedLanguage}`)
      const data = await response.json()
      setGroupes(data)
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

  const loadGammes = async () => {
    if (!selectedGroupe) {
      setGammes([])
      return
    }
    
    try {
      // Toujours filtrer par le groupe sélectionné
      const response = await fetch(`/api/gammes?language=${selectedLanguage}&groupeId=${selectedGroupe}&include=image,images`)
      const data = await response.json()
      
      // Mapper les données avec les images correctement formatées
      const mappedGammes = Array.isArray(data) ? data.map(g => ({
        ...asStrictGamme(g),
        image: g.image || { image_id: 0, name: '', storage: '' },
        images: g.images || [],
        groupe_id: selectedGroupe // S'assurer que le groupe_id est bien défini
      })) : []
      
      setGammes(mappedGammes)
      
      // Si une seule gamme est trouvée, la sélectionner automatiquement
      if (mappedGammes.length === 1) {
        setSelectedGamme(mappedGammes[0].gamme_id)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les gammes",
        variant: "destructive",
      })
    }
  }

  const loadProduits = async () => {
    try {
      const response = await fetch(`/api/produits?language=${selectedLanguage}&gammeId=${selectedGamme}`)
      const data = await response.json()
      console.log('API produits:', data)
      // Double vérification côté client pour s'assurer que les produits appartiennent à la bonne gamme
      const filteredProduits = Array.isArray(data) ? data.filter((p: Produit) => p.gamme_id === selectedGamme) : []
      setProduits(filteredProduits)
      setSelectedGammeProduits(filteredProduits) // Stocker les produits de la gamme sélectionnée
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les produits",
        variant: "destructive",
      })
    }
  }

  const onDragEnd = async (result: DropResult) => {
    console.log('onDragEnd appelé', result)
    if (!result.destination) return
    
    // Ne rien faire si on déplace vers la même position
    if (
      result.destination.droppableId === result.source.droppableId &&
      result.destination.index === result.source.index
    ) {
      return
    }

    const { source, destination } = result

    // Gestion du réordonnancement des gammes dans le catalogue (builder)
    if (source.droppableId === 'builder' && destination.droppableId === 'builder') {
      if (result.draggableId.startsWith('builder-')) {
        console.log('Réordonnancement des gammes dans le catalogue')
        
        // Créer les sections actuelles
        const sections = createSafeSections(catalogueItems, gammes)
        
        // Réorganiser les sections
        const [movedSection] = sections.splice(source.index, 1)
        sections.splice(destination.index, 0, movedSection)
        
        // Reconstruire catalogueItems à partir des sections réorganisées
        const newCatalogueItems: StrictCatalogueItem[] = []
        sections.forEach(section => {
          newCatalogueItems.push(section.gamme)
          newCatalogueItems.push(...section.produits)
        })
        
        setCatalogueItems(newCatalogueItems)
        return
      }
    }

    // Gestion du glisser-déposer depuis la section des produits de la gamme sélectionnée
    if (source.droppableId === 'selected-gamme-produits' && destination.droppableId === 'builder') {
      const produitId = parseInt(result.draggableId.replace('selected-gamme-produit-', ''))
      const produit = selectedGammeProduits.find(p => p.produit_id === produitId)
      
      if (produit) {
        console.log('Produit à ajouter:', produit)
        // Vérifier si le produit est déjà dans le builder
        if (isProduitInBuilder(produit.produit_id)) {
          console.log('Produit déjà dans le builder')
          return
        }
        
        // Vérifier si la gamme du produit est déjà dans le builder
        const gammeExiste = catalogueItems.some(
          item => item.type === 'gamme' && (item.data as StrictGamme).gamme_id === produit.gamme_id
        )
        console.log('Gamme existe déjà:', gammeExiste)

        const newItems = [...catalogueItems]
        
        // Si la gamme n'existe pas, l'ajouter avant le produit
        if (!gammeExiste && produit.gamme_id) {
          const gamme = gammes.find(g => g.gamme_id === produit.gamme_id)
          if (gamme) {
            const gammeItem: StrictCatalogueItem = {
              id: `gamme-${gamme.gamme_id}-${Date.now()}`,
              type: 'gamme',
              data: gamme
            }
            newItems.splice(destination.index, 0, gammeItem)
          }
        }

        // Ajouter le produit
        const newItem: StrictCatalogueItem = {
          id: `produit-${Date.now()}`,
          type: 'produit',
          data: produit
        }
        
        // Si la gamme n'existe pas, ajouter le produit juste après la gamme
        // Sinon, l'ajouter à la fin de la section de la gamme
        if (gammeExiste) {
          // Trouver l'index de la dernière gamme correspondante
          let lastGammeIndex = -1
          for (let i = 0; i < newItems.length; i++) {
            const item = newItems[i]
            if (item.type === 'gamme' && (item.data as StrictGamme).gamme_id === produit.gamme_id) {
              lastGammeIndex = i
            }
          }
          
          // Trouver le dernier produit de cette gamme
          let insertIndex = lastGammeIndex + 1
          while (insertIndex < newItems.length && 
                 newItems[insertIndex].type === 'produit' && 
                 (newItems[insertIndex].data as Produit).gamme_id === produit.gamme_id) {
            insertIndex++
          }
          
          newItems.splice(insertIndex, 0, newItem)
        } else {
          // Si la gamme n'existe pas, ajouter le produit à la fin
          newItems.push(newItem)
        }
        
        console.log('Nouveaux éléments du catalogue:', newItems)
        setCatalogueItems([...newItems])
        // Forcer le rafraîchissement de l'affichage des produits
        refreshProduits()
      }
      return
    }

    // 1. Sidebar vers builder : ajout
    if (source.droppableId.startsWith("sidebar-") && destination.droppableId === "builder") {
      const [, type, id] = result.draggableId.split("-")
      let data: any
      let itemType: "groupe" | "gamme" | "produit"

      if (type === "groupe") {
        data = groupes.find((g) => g.groupe_id.toString() === id)
        itemType = "groupe"
      } else if (type === "gamme") {
        data = gammes.find((g) => g.gamme_id.toString() === id)
        itemType = "gamme"
      } else if (type === "produit") {
        data = produits.find((p) => p.produit_id.toString() === id)
        itemType = "produit"
      } else {
        return // sécurité
      }

      if (data) {
        let newItems = [...catalogueItems]
        
        // Si on ajoute une gamme, on charge ses produits et on les insère juste après elle
        if (itemType === "gamme") {
          let gammeProduits = produits.filter((p) => p.gamme_id === data.gamme_id)
          if (gammeProduits.length === 0) {
            try {
              const resp = await fetch(`/api/produits?language=${selectedLanguage}&gammeId=${data.gamme_id}`)
              const fetched = await resp.json()
              console.log('Produits chargés pour la gamme déposée:', fetched)
              gammeProduits = Array.isArray(fetched) ? fetched.filter((p: Produit) => p.gamme_id === data.gamme_id) : []
            } catch (e) {
              console.error('Erreur chargement produits de la gamme déposée', e)
            }
          }
          const gammeItem: StrictCatalogueItem = {
            id: `gamme-${data.gamme_id}-${Date.now()}`,
            type: "gamme",
            data,
          }
          const produitsItems: StrictCatalogueItem[] = gammeProduits.map((p) => ({
            id: `produit-${p.produit_id}-${Date.now()}`,
            type: "produit",
            data: p,
          }))
          newItems.splice(destination.index, 0, gammeItem, ...produitsItems)
        } else {
        const newItem: StrictCatalogueItem = {
          id: `${itemType}-${Date.now()}`,
          type: itemType,
          data,
        }
        newItems.splice(destination.index, 0, newItem)
        }
        setCatalogueItems(newItems)
        console.log('catalogueItems après ajout:', newItems)
      }
      return
    }

    // 2. Builder vers builder : réordonner
    if (source.droppableId === "builder" && destination.droppableId === "builder") {
      let newItems = Array.from(catalogueItems)
      const [movedItem] = newItems.splice(source.index, 1)
      
      // Si c'est une gamme, on doit déplacer tous ses produits avec elle
      if (movedItem.type === 'gamme') {
        // Trouver tous les produits de cette gamme
        const gammeId = getSafeId(movedItem.data as StrictGamme)
        const gammeAndProducts = newItems.filter(
          item => (item.type === 'gamme' && getSafeId(item.data as StrictGamme) === gammeId) || 
                 (item.type === 'produit' && (item.data as Produit).gamme_id === gammeId)
        )
        
        // Créer un nouveau tableau sans la gamme et ses produits
        const filteredItems = newItems.filter(
          item => !((item.type === 'gamme' && getSafeId(item.data as StrictGamme) === gammeId) || 
                   (item.type === 'produit' && (item.data as Produit).gamme_id === gammeId))
        )
        
        // Calculer la nouvelle position d'insertion
        const insertIndex = destination.index > source.index 
          ? Math.max(0, destination.index - gammeAndProducts.length - 1)
          : Math.min(filteredItems.length, destination.index)
          
        // Insérer la gamme et ses produits à la nouvelle position
        filteredItems.splice(insertIndex, 0, movedItem, ...gammeAndProducts)
        newItems = filteredItems
      } 
      // Si c'est un produit, on vérifie s'il doit changer de gamme
      else if (movedItem.type === 'produit') {
        const produit = movedItem.data as Produit
        
        // Vérifier si on déplace vers une autre gamme
        let destGammeId = null
        
        // Vérifier si on dépose sur une gamme
        if (destination.index < newItems.length) {
          const destItem = newItems[destination.index]
          if (destItem.type === 'gamme') {
            destGammeId = getSafeId(destItem.data as StrictGamme)
          }
        }
        
        // Si on n'a pas trouvé de gamme, chercher la gamme précédente
        if (destGammeId === null) {
          for (let i = Math.min(destination.index, newItems.length - 1); i >= 0; i--) {
            if (newItems[i].type === 'gamme') {
              destGammeId = getSafeId(newItems[i].data as StrictGamme)
              break
            }
          }
        }
        
        // Mettre à jour la gamme du produit si nécessaire
        if (destGammeId !== null && produit.gamme_id !== destGammeId) {
          produit.gamme_id = destGammeId
        }
        
        // Insérer à la nouvelle position
        newItems.splice(destination.index, 0, movedItem)
      } 
      // Pour les autres éléments (groupes, etc.)
      else {
        newItems.splice(destination.index, 0, movedItem)
      }
      
      setCatalogueItems(newItems)
      return
    }

    // 3. Builder vers la bonne section sidebar : suppression
    if (
      source.droppableId === "builder" &&
      destination.droppableId.startsWith("sidebar-")
    ) {
      // On ne supprime que si le type correspond
      const item = catalogueItems[source.index]
      const sidebarType = destination.droppableId.replace("sidebar-", "")
      if (
        (item.type === "groupe" && sidebarType === "groupes") ||
        (item.type === "gamme" && sidebarType === "gammes") ||
        (item.type === "produit" && sidebarType === "produits")
      ) {
        const newItems = Array.from(catalogueItems)
        newItems.splice(source.index, 1)
        setCatalogueItems(newItems)
        console.log('catalogueItems après suppression:', newItems)
      }
      return
    }
  }

  const saveCatalogue = async () => {
    if (!catalogueName.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir un nom pour le catalogue",
        variant: "destructive",
      })
      return
    }

    try {
      const languageRecord = languages.find((l) => l.code === selectedLanguage)
      if (!languageRecord) return

      const items = catalogueItems.map((item) => ({
        type: item.type,
        id:
          item.type === "groupe"
            ? (item.data as Groupe).groupe_id
            : item.type === "gamme"
              ? getSafeId(item.data as StrictGamme)
              : (item.data as Produit).produit_id,
      }))

      const response = await fetch("/api/catalogue-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catalogueName,
          langage_id: languageRecord.langage_id,
          items,
        }),
      })

      if (response.ok) {
        toast({
          title: "Succès",
          description: "Catalogue sauvegardé avec succès",
        })
        setCatalogueName("")
        setCatalogueItems([])
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le catalogue",
        variant: "destructive",
      })
    }
  }

  const resolveImageUrl = (storage?: string, placeholder: string = "/placeholder.svg?height=60&width=60") => {
    if (!storage || typeof storage !== 'string') return placeholder
    // Nettoyage des préfixes éventuels
    const cleaned = storage.replace(/^public\\/i, '').replace(/^public\//i, '')
    if (cleaned.startsWith('http')) return cleaned
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`
  }

  const getItemImage = (item: StrictCatalogueItem) => {
    const images = (item.data as any).images
    const data: any = item.data as any
    const url = data.photo || (images && images[0]?.image?.storage) || (data.object_images && data.object_images[0]?.image?.storage) || undefined
    const resolved = resolveImageUrl(url)
    return resolved
  }

  const getItemName = (item: StrictCatalogueItem) => {
    return getSafeName(item.data);
  }

  const filteredGroupes = groupes.filter((groupe) => 
    groupe.groupename.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredProduits = produits.filter((produit) => 
    produit.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    produit.gamme_id === selectedGamme
  )

  const renderBreadcrumb = () => {
    const selectedGroupeData = groupes.find(g => g.groupe_id === selectedGroupe)
    const selectedGammeData = gammes.find(g => g.gamme_id === selectedGamme)

    return (
      <div className="flex items-center space-x-2 mb-4">
        {currentView !== 'groupes' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (currentView === 'produits') {
                setSelectedGamme(0);
                setCurrentView('gammes')
              } else if (currentView === 'gammes') {
                setSelectedGroupe(null)
                setCurrentView('groupes')
              }
            }}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Retour
          </Button>
        )}
        <div className="text-sm text-gray-600">
          {currentView === 'groupes' && 'Groupes'}
          {currentView === 'gammes' && selectedGroupeData && `${selectedGroupeData.groupename} > Gammes`}
          {currentView === 'produits' && selectedGroupeData && selectedGammeData && `${selectedGroupeData.groupename} > ${selectedGammeData.name} > Produits`}
        </div>
      </div>
    )
  }

  const renderSidebarContent = () => {
    if (currentView === 'groupes') {
      return (
        <div>
          <h3 className="font-medium text-gray-900 mb-4">Groupes disponibles</h3>
          <Droppable droppableId="sidebar-groupes" isDropDisabled={false}>
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {filteredGroupes.map((groupe, index) => (
                  <Draggable
                    key={`groupe-${groupe.groupe_id}`}
                    draggableId={`sidebar-groupe-${groupe.groupe_id}`}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <Card
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`cursor-pointer hover:shadow-lg transition-shadow border ${
                          snapshot.isDragging ? "border-[#008ea9] shadow-xl" : "border-gray-200"
                        }`}
                        onClick={() => setSelectedGroupe(groupe.groupe_id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={resolveImageUrl((groupe as any).photo || (groupe.images && groupe.images[0]?.image?.storage) || ((groupe as any).object_images && (groupe as any).object_images[0]?.image?.storage), "/placeholder.svg?height=40&width=40")}
                              alt={groupe.groupename}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900">{groupe.groupename}</p>
                              <p className="text-sm text-gray-500">{groupe._count.produits} produits</p>
                            </div>
                            <Grip className="h-5 w-5 text-gray-400" />
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      )
    }

    if (currentView === 'gammes') {
      return (
        <div>
          <h3 className="font-medium text-gray-900 mb-4">Gammes disponibles</h3>
          <Droppable droppableId="sidebar-gammes" isDropDisabled={false}>
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {filteredGammes
  .filter((gamme: StrictGamme) => gamme && gamme.gamme_id)
  .map((gamme: StrictGamme, index: number) => (
                  <Draggable
                    key={`gamme-${gamme.gamme_id}`}
                    draggableId={`sidebar-gamme-${gamme.gamme_id}`}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <Card
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`cursor-pointer hover:shadow-lg transition-shadow border ${
                          snapshot.isDragging ? "border-[#008ea9] shadow-xl" : "border-gray-200"
                        }`}
                        onClick={() => setSelectedGamme(gamme.gamme_id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 flex-shrink-0">
                              <img
                                src={gamme.object_images?.[0]?.image?.storage || '/placeholder.svg'}
                                alt={gamme.name}
                                className="w-full h-full object-cover rounded"
                                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                                  const target = e.target as HTMLImageElement;
                                  target.onerror = null;
                                  target.src = '/placeholder.svg';
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900">{gamme.name}</p>
                              <p className="text-sm text-gray-500">{gamme._count?.produits || 0} produits</p>
                            </div>
                            <Grip className="h-5 w-5 text-gray-400" />
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      )
    }

    if (currentView === 'produits') {
      return (
        <div>
          <h3 className="font-medium text-gray-900 mb-4">Produits disponibles</h3>
          <Droppable droppableId="sidebar-produits" isDropDisabled={false}>
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="grid grid-cols-2 gap-3">
                {filteredProduits.map((produit, index) => (
                  <Draggable
                    key={`produit-${produit.produit_id}`}
                    draggableId={`sidebar-produit-${produit.produit_id}`}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <Card
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`cursor-grab hover:shadow-lg transition-shadow border ${
                          snapshot.isDragging ? "border-[#008ea9] shadow-xl" : "border-gray-200"
                        }`}
                      >
                        <CardContent className="p-3">
                          <div className="flex flex-col items-center space-y-2">
                            <img
                              src={resolveImageUrl((produit as any).photo || (produit.images && produit.images[0]?.image?.storage) || ((produit as any).object_images && (produit as any).object_images[0]?.image?.storage), "/placeholder.svg?height=40&width=40")}
                              alt={produit.name}
                              className="w-10 h-10 object-cover rounded"
                            />
                            <div className="text-center min-w-0 w-full">
                              <p className="text-xs font-medium text-gray-900 truncate">{produit.name}</p>
                              <p className="text-xs text-gray-500">{produit.code}</p>
                              {produit.dosage && <p className="text-xs text-gray-400 truncate">{produit.dosage}</p>}
                            </div>
                            <Grip className="h-3 w-3 text-gray-400" />
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      )
    }

    return null
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <DragDropContext onDragEnd={onDragEnd}>
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Éléments du Catalogue</h2>
            
            {/* Language and Search in same row */}
            <div className="flex space-x-3">
              <div className="flex-1">
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="Langue" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((language) => (
                      <SelectItem key={language.langage_id} value={language.code}>
                        {language.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {renderBreadcrumb()}
          </div>
          
          <ScrollArea className="flex-1 px-6 py-4">
            {renderSidebarContent()}
          </ScrollArea>
        </div>

        {/* Builder */}
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-100">
          <div className="w-full max-w-5xl mx-auto">
            <div className="bg-white border border-gray-300 rounded-lg shadow-sm p-6 mb-6 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-semibold text-gray-900">Catalogue Builder</h1>
                <Badge variant="outline">{selectedLanguage}</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Nom du catalogue..."
                  value={catalogueName}
                  onChange={(e) => setCatalogueName(e.target.value)}
                  className="w-64"
                />
                <Button onClick={saveCatalogue} className="bg-[#008ea9] hover:bg-[#007a94]">
                  <Save className="h-4 w-4 mr-2" />
                  Enregistrer
                </Button>
                <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
                  <Printer className="h-4 w-4 mr-2" />
                  {showPreview ? "Builder" : "Aperçu"}
                </Button>
              </div>
            </div>

            {/* Section des produits de la gamme sélectionnée */}
            {selectedGammeProduits.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Produits de la gamme sélectionnée</h3>
                <Droppable key={refreshKey} droppableId="selected-gamme-produits" direction="horizontal">
                  {(dropProvided) => (
                    <div 
                      {...dropProvided.droppableProps} 
                      ref={dropProvided.innerRef}
                      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"
                    >
                      {selectedGammeProduits.map((produit, index) => {
                        // Vérifier si le produit est déjà dans le builder
                        const produitDejaDansBuilder = isProduitInBuilder(produit.produit_id)
                        
                        return (
                          <Draggable
                            key={`selected-gamme-produit-${produit.produit_id}`}
                            draggableId={`selected-gamme-produit-${produit.produit_id}`}
                            index={index}
                            isDragDisabled={produitDejaDansBuilder}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`cursor-grab ${produitDejaDansBuilder ? 'opacity-50' : ''}`}
                              >
                                <Card className={`relative group ${produitDejaDansBuilder ? 'bg-gray-50' : ''}`}>
                                  <CardContent className="p-3">
                                    <div className="flex flex-col items-center">
                                      <img
                                        src={resolveImageUrl(
                                          (produit as any).photo || 
                                          (produit.images && produit.images[0]?.image?.storage) || 
                                          ((produit as any).object_images && (produit as any).object_images[0]?.image?.storage),
                                          "/placeholder.svg?height=80&width=80"
                                        )}
                                        alt={produit.name}
                                        className="w-16 h-16 object-contain mb-2"
                                      />
                                      <p className="text-sm font-medium text-center text-gray-900 truncate w-full">
                                        {produit.name}
                                      </p>
                                      {produit.dosage ? (
                                        <p className="text-xs text-gray-500">{produit.dosage}</p>
                                      ) : (
                                        <p className="text-xs text-gray-400">Sans dosage</p>
                                      )}
                                      {produitDejaDansBuilder && (
                                        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center rounded-md">
                                          <span className="text-white text-xs font-medium bg-black bg-opacity-50 px-2 py-1 rounded">
                                            Déjà ajouté
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>
                            )}
                          </Draggable>
                        )
                      })}
                      {dropProvided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            )}

            <Droppable droppableId="builder">
              {(provided: DroppableProvided, snapshot: DroppableStateSnapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[400px] bg-white border-2 rounded-lg p-8 transition-colors duration-200 ${
                    snapshot.isDraggingOver ? "border-[#008ea9] bg-[#008ea9]/5" : "border-gray-200"
                  }`}
                >
                  {catalogueItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <Plus className="h-12 w-12 mb-4" />
                      <p className="text-lg font-medium">Glissez des éléments ici</p>
                      <p className="text-sm">Commencez par sélectionner un groupe dans la sidebar</p>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      {createSafeSections(catalogueItems, gammes).map((section, sIdx) => (
                        <Draggable 
                          key={section.gamme.id} 
                          draggableId={`builder-${section.gamme.id}`} 
                          index={sIdx}
                        >
                          {(provided, snapshot) => (
                            <div 
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`border-b border-gray-200 pb-8 ${
                                snapshot.isDragging ? 'opacity-75' : ''
                              }`}
                            >
                              <div className="flex items-center mb-6" {...provided.dragHandleProps}>
                                {(() => {
                                  const g = section.gamme.data as any
                                  const computedLogo = g.logo || (g.object_images && g.object_images[0]?.image?.storage) || (g.images && g.images[0]?.image?.storage) || undefined
                                  const url = resolveImageUrl(computedLogo, "/placeholder.svg?height=80&width=200")
                                  return (
                                    <img
                                      src={url}
                                      alt={getItemName(section.gamme)}
                                      className="h-20 object-contain mr-4"
                                      style={{ maxWidth: 220 }}
                                    />
                                  )
                                })()}
                                <h2 className="text-2xl font-bold text-gray-800">
                                  {getItemName(section.gamme)}
                                </h2>
                                <Grip className="h-6 w-6 text-gray-400 ml-4 cursor-grab" />
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                {section.produits.map((pItem, pIndex) => (
                                  <Draggable 
                                    key={pItem.id} 
                                    draggableId={`builder-product-${pItem.id}`} 
                                    index={pIndex}
                                  >
                                    {(provided, snapshot) => (
                                      <Card 
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className={`relative cursor-grab ${
                                          snapshot.isDragging ? 'opacity-75 transform rotate-3' : ''
                                        }`}
                                      >
                                        <CardContent className="p-4">
                                          <img
                                            src={resolveImageUrl((pItem.data as any).photo || (pItem.data.images && pItem.data.images[0]?.image?.storage) || ((pItem.data as any).object_images && (pItem.data as any).object_images[0]?.image?.storage), "/placeholder.svg?height=120&width=120")}
                                            alt={getItemName(pItem)}
                                            className="w-24 h-24 object-contain mx-auto mb-2"
                                          />
                                          <div className="text-center">
                                            <div className="font-medium text-gray-900">{getItemName(pItem)}</div>
                                            <div className="text-sm text-gray-500 mt-1">
                                              {(pItem.data as any).dosage || (pItem.data as any).colisage || (pItem.data as any).code}
                                            </div>
                                          </div>
                                          <button
                                            title="Supprimer"
                                            onClick={() => {
                                              const isLastProduct = section.produits.length === 1
                                              setDeleteConfirm({
                                                show: true,
                                                item: pItem,
                                                isLastProduct
                                              })
                                            }}
                                            className="absolute bottom-2 right-2 p-1 rounded hover:bg-red-100 transition-colors"
                                            style={{ lineHeight: 0 }}
                                          >
                                            <Trash2 className="h-5 w-5 text-gray-400 hover:text-red-600 transition-colors" />
                                          </button>
                                        </CardContent>
                                      </Card>
                                    )}
                                  </Draggable>
                                ))}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    </div>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </div>
      </DragDropContext>

      <ConfirmationDialog
        open={deleteConfirm.show}
        onOpenChange={(open) => setDeleteConfirm({ show: open, item: null, isLastProduct: false })}
        title="Supprimer le produit"
        description={
          deleteConfirm.isLastProduct
            ? "Ce produit est le dernier de sa gamme. En le supprimant, la gamme sera également retirée du catalogue. Êtes-vous sûr de vouloir continuer ?"
            : "Êtes-vous sûr de vouloir supprimer ce produit du catalogue ?"
        }
        confirmText="Supprimer"
        cancelText="Annuler"
        onConfirm={() => {
          if (deleteConfirm.item) {
            const sections = createSafeSections(catalogueItems, gammes)
            const section = sections.find(s => 
              s.produits.some(p => p.id === deleteConfirm.item?.id)
            )
            
            if (section && deleteConfirm.isLastProduct) {
              // Dernier produit de la section: supprimer le produit ET l'entête de gamme
              const updated = catalogueItems.filter((ci) => 
                ci.id !== deleteConfirm.item?.id && ci.id !== section.gamme.id
              )
              setCatalogueItems(updated)
            } else {
              // Sinon, ne supprimer que le produit
              const updated = catalogueItems.filter((ci) => ci.id !== deleteConfirm.item?.id)
              setCatalogueItems(updated)
            }
          }
          setDeleteConfirm({ show: false, item: null, isLastProduct: false })
        }}
        variant="destructive"
      />
    </div>
  )
}