'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type Item = {
  id: number | string
  type: 'produit' | 'gamme'
  name: string
  image?: string | null
  code?: string
}

type ProductPanelProps = {
  produits: Item[]
  gammes: Item[]
  onDragStart: (item: Item) => void
  onDragEnd: () => void
  className?: string
}

export function ProductPanel({ produits, gammes, onDragStart, onDragEnd, className }: ProductPanelProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('produits')

  const filteredProduits = produits.filter(produit =>
    produit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produit.code?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredGammes = gammes.filter(gamme =>
    gamme.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className={cn('flex flex-col h-full', className)}>
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Éléments disponibles</h3>
        <div className="mt-2">
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      <Tabs 
        defaultValue="produits" 
        className="flex-1 flex flex-col overflow-hidden"
        onValueChange={setActiveTab}
      >
        <TabsList className="w-full rounded-none border-b">
          <TabsTrigger value="produits" className="flex-1">
            Produits <Badge variant="secondary" className="ml-2">{filteredProduits.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="gammes" className="flex-1">
            Gammes <Badge variant="secondary" className="ml-2">{filteredGammes.length}</Badge>
          </TabsTrigger>
        </TabsList>
        
        <div className="flex-1 overflow-auto p-4">
          <TabsContent value="produits" className="m-0 h-full">
            <div className="grid grid-cols-1 gap-2">
              {filteredProduits.map((item) => (
                <ProductItem 
                  key={`produit-${item.id}`}
                  item={item}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                />
              ))}
              {filteredProduits.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  Aucun produit trouvé
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="gammes" className="m-0 h-full">
            <div className="grid grid-cols-1 gap-2">
              {filteredGammes.map((item) => (
                <ProductItem 
                  key={`gamme-${item.id}`}
                  item={item}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                />
              ))}
              {filteredGammes.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  Aucune gamme trouvée
                </div>
              )}
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

function ProductItem({ 
  item, 
  onDragStart, 
  onDragEnd 
}: { 
  item: Item
  onDragStart: (item: Item) => void
  onDragEnd: () => void
}) {
  return (
    <Card
      draggable
      onDragStart={() => onDragStart(item)}
      onDragEnd={onDragEnd}
      className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
    >
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          {item.image ? (
            <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border">
              <img
                src={`/uploads/${item.image}`}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="h-10 w-10 flex-shrink-0 rounded-md bg-muted flex items-center justify-center">
              {item.type === 'produit' ? 'P' : 'G'}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{item.name}</p>
            {item.code && (
              <p className="text-xs text-muted-foreground truncate">{item.code}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
