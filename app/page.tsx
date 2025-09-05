"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Package, Users, Globe } from "lucide-react"

interface DashboardStats {
  catalogues: number
  produits: number
  gammes: number
  langues: number
}

export default function Dashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/dashboard/stats")
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        }
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statsConfig = [
    {
      title: "Catalogues",
      value: stats?.catalogues || 0,
      description: "Catalogues actifs",
      icon: BookOpen,
      color: "text-blue-600",
    },
    {
      title: "Produits",
      value: stats?.produits || 0,
      description: "Produits référencés",
      icon: Package,
      color: "text-green-600",
    },
    {
      title: "Gammes",
      value: stats?.gammes || 0,
      description: "Gammes disponibles",
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Langues",
      value: stats?.langues || 0,
      description: "Langues supportées",
      icon: Globe,
      color: "text-orange-600",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Bienvenue dans votre système de gestion de catalogues</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfig.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {loading ? "..." : stat.value}
              </div>
              <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>Accédez rapidement aux fonctionnalités principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => router.push('/catalogues/nouveau')}
            >
              <BookOpen className="h-8 w-8 text-[#008ea9] mb-2" />
              <h3 className="font-medium">Nouveau Catalogue</h3>
              <p className="text-sm text-gray-600">Créer un nouveau catalogue</p>
            </div>
            <div 
              className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => router.push('/produits/nouveau')}
            >
              <Package className="h-8 w-8 text-[#008ea9] mb-2" />
              <h3 className="font-medium">Ajouter Produit</h3>
              <p className="text-sm text-gray-600">Référencer un nouveau produit</p>
            </div>
            <div 
              className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => router.push('/gammes')}
            >
              <Users className="h-8 w-8 text-[#008ea9] mb-2" />
              <h3 className="font-medium">Gérer Gammes</h3>
              <p className="text-sm text-gray-600">Organiser les gammes de produits</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
