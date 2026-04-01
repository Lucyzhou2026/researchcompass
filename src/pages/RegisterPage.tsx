import React, { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

type FormValues = {
  email: string
  password: string
  confirmPassword: string
}

export const RegisterPage: React.FC = () => {
  const { t } = useTranslation()
  const { register: doRegister } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const schema = useMemo(() => z.object({
    email: z.string().email(t('auth.validation.email')),
    password: z.string().min(8, t('auth.validation.password_min')),
    confirmPassword: z.string().min(8, t('auth.validation.password_min')),
  }).refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: t('auth.validation.password_mismatch'),
  }), [t])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
    mode: 'onSubmit',
  })

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null)
    try {
      await doRegister(values.email, values.password)
      try {
        sessionStorage.setItem('auth.signup_success', '1')
      } catch {
      }
      navigate('/dashboard', { replace: true })
    } catch (e: any) {
      const code = typeof e?.message === 'string' ? e.message : 'unknown'
      setServerError(t(`auth.errors.${code}` as any, { defaultValue: t('auth.errors.unknown') }))
    }
  })

  return (
    <div className="container mx-auto px-4 py-10 max-w-md">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('auth.register.title')}</h1>
        <p className="text-sm text-slate-600 mb-6">{t('auth.register.subtitle')}</p>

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
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label={t('auth.fields.confirm_password')}
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {serverError && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {serverError}
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            {t('auth.register.submit')}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600 flex justify-center gap-1">
          <span>{t('auth.register.have_account')}</span>
          <Link to="/auth/login" className="text-blue-600 hover:underline">{t('auth.register.to_login')}</Link>
        </div>
      </div>
    </div>
  )
}
