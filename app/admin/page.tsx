'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState({
    totalRecipes: 0,
    pendingRecipes: 0,
    totalUsers: 0,
    totalReports: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }
      setUser(user)

      // Check if user is admin
      const { data: profileData } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profileData || profileData.role !== 'admin') {
        router.push('/')
        return
      }

      setProfile(profileData)
      fetchStats()
    }

    checkAdmin()
  }, [supabase, router])

  const fetchStats = async () => {
    try {
      const [recipesRes, pendingRes, usersRes, reportsRes] = await Promise.all([
        supabase.from('recipes').select('id', { count: 'exact', head: true }),
        supabase.from('recipes').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ])

      setStats({
        totalRecipes: recipesRes.count || 0,
        pendingRecipes: pendingRes.count || 0,
        totalUsers: usersRes.count || 0,
        totalReports: reportsRes.count || 0,
      })
    } catch (err) {
      console.error('Error fetching stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Recipes</h3>
            <p className="text-3xl font-bold">{stats.totalRecipes}</p>
          </div>
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Pending Approval</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.pendingRecipes}</p>
          </div>
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Users</h3>
            <p className="text-3xl font-bold">{stats.totalUsers}</p>
          </div>
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Pending Reports</h3>
            <p className="text-3xl font-bold text-red-600">{stats.totalReports}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/admin/recipes" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Manage Recipes</h2>
            <p className="text-gray-600">Review, approve, reject, or edit recipes</p>
          </Link>

          <Link href="/admin/users" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Manage Users</h2>
            <p className="text-gray-600">View and manage user accounts</p>
          </Link>

          <Link href="/admin/reports" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Manage Reports</h2>
            <p className="text-gray-600">Review and resolve user reports</p>
          </Link>

          <Link href="/admin/categories" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Manage Categories</h2>
            <p className="text-gray-600">Add, edit, or remove categories</p>
          </Link>

          <Link href="/admin/cuisines" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Manage Cuisines</h2>
            <p className="text-gray-600">Add, edit, or remove cuisines</p>
          </Link>

          <Link href="/admin/analytics" className="card hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2">Analytics</h2>
            <p className="text-gray-600">View platform statistics and insights</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
