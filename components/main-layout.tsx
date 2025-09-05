"use client"

import type React from "react"

import { Sidebar } from "./sidebar"

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="h-screen bg-gray-50">
      <Sidebar />
      <main className="pl-64 h-full overflow-hidden">
        <div className="p-6 h-full overflow-auto">{children}</div>
      </main>
    </div>
  )
}
