'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function AdminReportsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved' | 'dismissed'>('all')

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || profile.role !== 'admin') {
        router.push('/')
        return
      }

      setUser(user)
      fetchReports()
    }

    checkAdmin()
  }, [supabase, router, filter])

  const fetchReports = async () => {
    try {
      let query = supabase
        .from('reports')
        .select(`
          *,
          recipe:recipes(title, id),
          reporter:users!reports_user_id_fkey(username, email),
          admin:users!reports_admin_id_fkey(username)
        `)
        .order('created_at', { ascending: false })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setReports(data || [])
    } catch (err: any) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateReportStatus = async (reportId: string, status: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { error } = await supabase
        .from('reports')
        .update({
          status,
          admin_id: user?.id,
          resolved_at: status === 'resolved' ? new Date().toISOString() : null,
        })
        .eq('id', reportId)

      if (error) throw error
      fetchReports()
    } catch (err: any) {
      alert(err.message || 'Failed to update report status')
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Reports</h1>
          <Link href="/admin" className="btn-secondary">
            Back to Dashboard
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded ${filter === 'pending' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`px-4 py-2 rounded ${filter === 'resolved' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Resolved
          </button>
          <button
            onClick={() => setFilter('dismissed')}
            className={`px-4 py-2 rounded ${filter === 'dismissed' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Dismissed
          </button>
        </div>

        {/* Reports List */}
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-600">No reports found</p>
            </div>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">Reported Recipe:</span>
                      <Link
                        href={`/recipes/${report.recipe_id}`}
                        className="text-primary-600 hover:underline"
                      >
                        {report.recipe?.title || 'Recipe'}
                      </Link>
                    </div>
                    <p className="text-gray-600 mb-2">
                      <span className="font-semibold">Reported by:</span>{' '}
                      {report.reporter?.username || report.reporter?.email || 'Unknown'}
                    </p>
                    <p className="text-gray-700 mb-2">
                      <span className="font-semibold">Reason:</span> {report.reason}
                    </p>
                    <p className="text-sm text-gray-500">
                      Reported on {new Date(report.created_at).toLocaleDateString()}
                      {report.resolved_at && (
                        <> • Resolved on {new Date(report.resolved_at).toLocaleDateString()}</>
                      )}
                      {report.admin && <> • By {report.admin.username}</>}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className={`px-3 py-1 rounded text-sm ${
                      report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {report.status}
                    </span>
                    {report.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateReportStatus(report.id, 'resolved')}
                          className="btn-primary text-sm"
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() => updateReportStatus(report.id, 'dismissed')}
                          className="btn-secondary text-sm"
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
