import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

type FormValues = {
  email: string
  password: string
}

export const LoginPage: React.FC = () => {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState<string | null>(null)
  const [signupSuccess, setSignupSuccess] = useState(false)

  useEffect(() => {
    try {
      const v = sessionStorage.getItem('auth.signup_success')
      if (v === '1') {
        setSignupSuccess(true)
        sessionStorage.removeItem('auth.signup_success')
      }
    } catch {
    }
  }, [])

  const schema = useMemo(() => z.object({
    email: z.string().email(t('auth.validation.email')),
    password: z.string().min(8, t('auth.validation.password_min')),
  }), [t])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
    mode: 'onSubmit',
  })

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null)
    try {
      await login(values.email, values.password)
      const from = (location.state as any)?.from
      navigate(typeof from === 'string' ? from : '/dashboard', { replace: true })
    } catch (e: any) {
      const code = typeof e?.message === 'string' ? e.message : 'unknown'
      setServerError(t(`auth.errors.${code}` as any, { defaultValue: t('auth.errors.unknown') }))
    }
  })

  return (
    <div className="container mx-auto px-4 py-10 max-w-md">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('auth.login.title')}</h1>
        <p className="text-sm text-slate-600 mb-6">{t('auth.login.subtitle')}</p>

        {signupSuccess && (
          <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2 mb-4">
            {t('auth.register.success_login')}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label={t('auth.fields.email')}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label={t('auth.fields.password')}
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {serverError && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {serverError}
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            {t('auth.login.submit')}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600 flex justify-center gap-1">
          <span>{t('auth.login.no_account')}</span>
          <Link to="/auth/register" className="text-blue-600 hover:underline">{t('auth.login.to_register')}</Link>
        </div>
      </div>
    </div>
  )
}
