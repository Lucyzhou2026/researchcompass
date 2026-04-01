import React from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'

export const AuthPage: React.FC = () => {
  const { type } = useParams<{ type: string }>()

  if (type === 'login') return <LoginPage />
  if (type === 'register') return <RegisterPage />

  return <Navigate to="/auth/login" replace />
}
