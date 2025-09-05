"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Package, Layers, Globe, BookOpen, Settings, Cog } from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Catalogues",
    href: "/catalogues",
    icon: BookOpen,
  },
  {
    name: "Groupes",
    href: "/groupes",
    icon: Users,
  },
  {
    name: "Gammes",
    href: "/gammes",
    icon: Package,
  },
  {
    name: "Produits",
    href: "/produits",
    icon: Layers,
  },
  {
    name: "Langues",
    href: "/langues",
    icon: Globe,
  },
  {
    name: "Catalogue Builder",
    href: "/catalogue-builder",
    icon: Settings,
  },
  {
    name: "Paramètres",
    href: "/parametres",
    icon: Cog,
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="fixed top-0 left-0 z-20 h-screen w-64 flex flex-col bg-[#008ea9] text-white">
      {/* Logo/Header */}
      <div className="flex h-16 items-center px-6 border-b border-[#007a94]">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded bg-white/20 flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">Catalogue NPG</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-white/20 text-white" : "text-white/80 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User section */}
      <div className="border-t border-[#007a94] p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
            <span className="text-sm font-medium">A</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">Admin</p>
            <p className="text-xs text-white/60 truncate">admin@npg.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
