import { useState, type FormEvent } from 'react';
import { Dumbbell, Eye, EyeOff, Loader2, Type } from 'lucide-react';
import { validateUsername } from '../../logic/auth';
import { signInWithUsername, signUpWithUsername } from '../../services/authService';
import { ErrorBanner } from '../ui/ErrorBanner';

type AuthMode = 'login' | 'signup';

interface AuthScreenProps {
  clearMode: boolean;
  onToggleClearMode: () => void;
}

export function AuthScreen({ clearMode, onToggleClearMode }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const usernameHelper =
    username.trim().length > 0 ? validateUsername(username) : null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const result =
        mode === 'login'
          ? await signInWithUsername(username, password)
          : await signUpWithUsername(username, password);

      if (result.errorMessage) {
        setErrorMessage(result.errorMessage);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Tuntematon virhe kirjautumisessa.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center bg-zinc-950 px-5 py-8 text-zinc-50">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={onToggleClearMode}
          aria-pressed={clearMode}
          className={`flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            clearMode
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
              : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white'
          }`}
        >
          <Type className="h-4 w-4" />
          <span>Selkeä tila</span>
        </button>
      </div>

      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
          <Dumbbell className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">TreeniFlow</h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Nopea salitreenipäiväkirja ilman turhaa naputtelua
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-2xl">
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage(null);
            }}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-zinc-800 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Kirjaudu sisään
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMessage(null);
            }}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-zinc-800 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Luo tili
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage(null)} />

          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-sm font-medium text-zinc-200"
            >
              Käyttäjänimi
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="esim. matti_salilla"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-[48px] w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            />
            {usernameHelper ? (
              <p className="mt-1.5 text-xs text-amber-300">{usernameHelper}</p>
            ) : (
              <p className="mt-1.5 text-xs text-zinc-500">
                Sallitut merkit: a–z, 0–9, alaviiva (_) ja väliviiva (-).
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-zinc-200"
            >
              Salasana
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Vähintään 6 merkkiä"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="min-h-[48px] w-full rounded-xl border border-zinc-700 bg-zinc-950 pl-3.5 pr-12 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Piilota salasana' : 'Näytä salasana'}
                className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-base font-bold text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
            <span>{mode === 'login' ? 'Kirjaudu sisään' : 'Luo käyttäjätili'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
