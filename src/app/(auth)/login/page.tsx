import { isSupabaseConfigured } from '@/lib/supabase/config';
import { LoginClient } from '@/components/auth/LoginClient';

export default function LoginPage() {
  const isDemoMode = !isSupabaseConfigured();
  return <LoginClient isDemoMode={isDemoMode} />;
}
