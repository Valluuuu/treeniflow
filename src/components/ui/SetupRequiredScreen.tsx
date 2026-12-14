import { AlertTriangle, Database, FileCode2 } from 'lucide-react';
import { missingEnvVars } from '../../services/supabase';

export function SetupRequiredScreen() {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center bg-zinc-950 px-5 py-8 text-zinc-50">
      <div className="rounded-2xl border border-amber-500/30 bg-zinc-900 p-6 shadow-xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">
          TreeniFlow vaatii Supabase-asetukset
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          Sovelluksen ympäristömuuttujat puuttuvat. Lisää ne projektin{' '}
          <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300">.env</code>-tiedostoon
          tai Vercelin asetuksiin ja käynnistä sovellus uudelleen.
        </p>

        <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Puuttuvat muuttujat
          </p>
          <ul className="mt-2 space-y-1.5 font-mono text-sm text-amber-300">
            {missingEnvVars.map((envName) => (
              <li key={envName}>• {envName}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 space-y-3 text-sm text-zinc-300">
          <div className="flex items-start gap-2.5">
            <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Kopioi <code className="text-zinc-100">.env.example</code> tiedostoksi{' '}
              <code className="text-zinc-100">.env</code> ja täytä Supabasen URL sekä anon-avain.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Aja <code className="text-zinc-100">supabase/schema.sql</code> Supabasen SQL
              Editorissa ja kytke Email-kirjautumisen &quot;Confirm email&quot; pois päältä.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
