'use client'

import { Sidebar } from '@/components/dashboard/Sidebar'
import { useEffect, useState } from 'react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarWidth, setSidebarWidth] = useState(256) // 64 * 4 = 256px (w-64)

  useEffect(() => {
    // Sync with sidebar state from localStorage
    const checkSidebarState = () => {
      if (typeof window !== 'undefined') {
        const savedState = localStorage.getItem('sidebarCollapsed')
        if (savedState === 'true') {
          setSidebarWidth(80) // 20 * 4 = 80px (w-20)
        } else {
          setSidebarWidth(256) // 64 * 4 = 256px (w-64)
        }
      }
    }

    // Initial check
    checkSidebarState()
    
    // Poll localStorage to detect changes (for same-window updates)
    const interval = setInterval(checkSidebarState, 100)
    
    // Listen for storage changes (for cross-tab updates)
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', checkSidebarState)
      
      // Listen for custom event (for immediate same-window updates)
      const handleSidebarToggle = () => {
        checkSidebarState()
      }
      window.addEventListener('sidebarToggle', handleSidebarToggle)

      return () => {
        clearInterval(interval)
        window.removeEventListener('storage', checkSidebarState)
        window.removeEventListener('sidebarToggle', handleSidebarToggle)
      }
    }

    return () => {
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />
      <main 
        className="flex-1 overflow-y-auto transition-all duration-300"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        {children}
      </main>
    </div>
  )
}