import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  label = 'Ladataan...',
  fullScreen = false,
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-zinc-300 ${
        fullScreen ? 'min-h-[100dvh] bg-zinc-950' : 'py-12'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
      <p className="text-sm font-medium text-zinc-400">{label}</p>
    </div>
  );
}
