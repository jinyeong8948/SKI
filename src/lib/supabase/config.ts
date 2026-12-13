export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getLocalDataDir(): string {
  return process.env.SKI_DATA_DIR || `${process.cwd()}/.local-data`;
}
