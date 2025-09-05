'use client'

import { useSortable } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Item = {
  id: number | string
  type: 'produit' | 'gamme'
  name: string
  image?: string | null
  code?: string
}

type SortableItemProps = {
  id: string | number
  item: Item
  onRemove?: (id: string | number) => void
}

export function SortableItem({ id, item, onRemove }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <CardContent className="p-2">
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="p-1 rounded-md hover:bg-accent cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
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
            </div>
            
            {onRemove && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => onRemove(id)}
              >
                <X className="h-3.5 w-3.5" />
                <span className="sr-only">Supprimer</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

type SortableGridProps = {
  id: string
  items: Item[]
  onItemsChange?: (items: Item[]) => void
  onRemoveItem?: (id: string | number) => void
}

export function SortableGrid({ id, items, onItemsChange, onRemoveItem }: SortableGridProps) {
  const { setNodeRef, isOver } = useDroppable({ id })
  
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'grid gap-4',
        'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
        'p-4 border-2 border-dashed rounded-lg min-h-[200px]',
        'transition-colors',
        isOver ? 'border-primary/50 bg-primary/5' : 'border-muted-foreground/20'
      )}
    >
      {items.length === 0 ? (
        <div className="col-span-full flex flex-col items-center justify-center text-muted-foreground h-32">
          <p>Glissez des éléments ici</p>
          <p className="text-xs">ou utilisez le panneau de droite</p>
        </div>
      ) : (
        items.map((item) => (
          <SortableItem
            key={`${item.type}-${item.id}`}
            id={`${item.type}-${item.id}`}
            item={item}
            onRemove={onRemoveItem}
          />
        ))
      )}
    </div>
  )
}
