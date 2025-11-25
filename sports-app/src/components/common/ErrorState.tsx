export function ErrorState({ message = "Something went wrong." }: { message?: string }) {
  return (
    <div className="flex items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/40 p-6 text-sm text-rose-200">
      {message}
    </div>
  );
}
