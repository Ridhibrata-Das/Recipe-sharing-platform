'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState({
    myRecipes: 0,
    publishedRecipes: 0,
    pendingRecipes: 0,
  })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/signin')
        return
      }
      
      setUser(user)

      // Get user profile
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(profileData)
      
      // Fetch basic stats
      fetchStats(user.id)
    }

    getUser()
  }, [supabase, router])

  const fetchStats = async (userId: string) => {
    try {
      const [recipesRes, publishedRes, pendingRes] = await Promise.allSettled([
        supabase.from('recipes').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('recipes').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'published'),
        supabase.from('recipes').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'pending'),
      ])

      const getCount = (result: PromiseSettledResult<any>) => {
        return result.status === 'fulfilled' && result.value.data ? result.value.count || 0 : 0
      }

      setStats({
        myRecipes: getCount(recipesRes),
        publishedRecipes: getCount(publishedRes),
        pendingRecipes: getCount(pendingRes),
      })
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {profile?.full_name || profile?.username || user?.email?.split('@')[0] || 'User'}!
        </h1>
        <p className="text-gray-600">Manage your recipes and connect with the community</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-2">My Recipes</h3>
          <p className="text-3xl font-bold">{stats.myRecipes}</p>
          <p className="text-sm text-gray-600 mt-1">
            {stats.publishedRecipes} published • {stats.pendingRecipes} pending
          </p>
        </div>

        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Published</h3>
          <p className="text-3xl font-bold text-green-600">{stats.publishedRecipes}</p>
          <p className="text-sm text-gray-600 mt-1">Public recipes</p>
        </div>

        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Pending</h3>
          <p className="text-3xl font-bold text-yellow-600">{stats.pendingRecipes}</p>
          <p className="text-sm text-gray-600 mt-1">Awaiting approval</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Link href="/recipes/new" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">➕</div>
          <h3 className="font-semibold mb-2">Create New Recipe</h3>
          <p className="text-sm text-gray-600">Share your favorite recipe</p>
        </Link>

        <Link href="/dashboard/requests/new" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">📝</div>
          <h3 className="font-semibold mb-2">Request a Recipe</h3>
          <p className="text-sm text-gray-600">Ask the community</p>
        </Link>

        <Link href="/recipes/shared" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">📤</div>
          <h3 className="font-semibold mb-2">Share Recipes</h3>
          <p className="text-sm text-gray-600">Send to friends</p>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <div className="text-center py-12 text-gray-500">
          <p>No recent activity</p>
          <Link href="/recipes/new" className="text-primary-600 hover:text-primary-700 mt-2 inline-block">
            Create your first recipe →
          </Link>
        </div>
      </div>
    </div>
  )
}