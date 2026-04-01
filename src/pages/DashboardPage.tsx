import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth()

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Dashboard</h1>
      <p className="text-slate-600 mb-6">{user?.email || user?.id}</p>

      <div className="flex items-center gap-3">
        <Link to="/projects" className="text-blue-600 hover:underline">Go to Projects</Link>
        <button
          type="button"
          onClick={() => logout()}
          className="text-slate-600 hover:underline"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

