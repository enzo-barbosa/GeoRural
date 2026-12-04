import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Trash2,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { apiErrorMessage } from '@/lib/errors'

const inputClass =
  'w-full rounded-lg border border-input bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function formatMemberSince(value: string) {
  try {
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(
      new Date(value)
    )
  } catch {
    return value
  }
}

export function Profile() {
  const { user, updateProfile, deleteAccount } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSaved, setProfileSaved] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSaved, setPasswordSaved] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!deleteOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDeleteOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [deleteOpen])

  if (!user) return null

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setProfileError(null)
    setProfileSaved(false)
    setProfileSaving(true)
    try {
      await updateProfile({ name: name.trim(), email: email.trim() })
      setProfileSaved(true)
    } catch (err) {
      setProfileError(
        apiErrorMessage(err, 'Não foi possível salvar seus dados.')
      )
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordError(null)
    setPasswordSaved(false)

    if (newPassword !== confirmPassword) {
      setPasswordError('A confirmação não corresponde à nova senha.')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('A nova senha precisa ter pelo menos 8 caracteres.')
      return
    }

    setPasswordSaving(true)
    try {
      await updateProfile({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSaved(true)
    } catch (err) {
      setPasswordError(
        apiErrorMessage(err, 'Não foi possível alterar a senha.')
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleDelete = async (event: FormEvent) => {
    event.preventDefault()
    setDeleteError(null)
    setDeleting(true)
    try {
      await deleteAccount({ password: deletePassword })
      navigate('/')
    } catch (err) {
      setDeleteError(
        apiErrorMessage(err, 'Não foi possível excluir a conta.')
      )
      setDeleting(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Perfil
        </h1>
        <p className="mt-2 text-muted">
          Gerencie seus dados de acesso e as informações da conta.
        </p>
      </header>

      <div className="space-y-6">
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-lg font-bold text-primary-strong">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                <UserRound className="h-4 w-4 text-primary" />
                Dados da conta
              </h2>
              <p className="text-sm text-muted">
                Membro desde {formatMemberSince(user.created_at)}
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Nome
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {profileError && (
              <p className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {profileError}
              </p>
            )}
            {profileSaved && (
              <p className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                Dados atualizados.
              </p>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={profileSaving}>
                {profileSaving ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <KeyRound className="h-4 w-4 text-primary" />
            Senha
          </h2>
          <p className="mt-1 text-sm text-muted">
            Para trocar a senha, confirme a senha atual.
          </p>

          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-sm font-medium text-ink-soft"
              >
                Senha atual
              </label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Nova senha
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Confirmar nova senha
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {passwordError && (
              <p className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {passwordError}
              </p>
            )}
            {passwordSaved && (
              <p className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                Senha alterada.
              </p>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="outline"
                disabled={passwordSaving}
              >
                {passwordSaving ? 'Alterando...' : 'Alterar senha'}
              </Button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-destructive/30 bg-surface p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-destructive">
            <Trash2 className="h-4 w-4" />
            Excluir conta
          </h2>
          <p className="mt-2 text-sm text-muted">
            A exclusão remove permanentemente sua conta, suas áreas salvas,
            todas as análises, mapas e relatórios. Esta ação não pode ser
            desfeita.
          </p>
          <div className="mt-5">
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setDeleteError(null)
                setDeletePassword('')
                setDeleteOpen(true)
              }}
            >
              Excluir minha conta
            </Button>
          </div>
        </section>
      </div>

      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setDeleteOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl"
          >
            <h2
              id="delete-account-title"
              className="text-lg font-semibold text-ink"
            >
              Excluir conta
            </h2>
            <p className="mt-2 text-sm text-muted">
              Confirme sua senha para excluir a conta e todos os dados
              associados.
            </p>

            <form onSubmit={handleDelete} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="delete-password"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Senha
                </label>
                <input
                  id="delete-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={deletePassword}
                  onChange={(event) => setDeletePassword(event.target.value)}
                  className={inputClass}
                />
              </div>

              {deleteError && (
                <p className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {deleteError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDeleteOpen(false)}
                  disabled={deleting}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={deleting}
                >
                  {deleting ? 'Excluindo...' : 'Excluir conta'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
