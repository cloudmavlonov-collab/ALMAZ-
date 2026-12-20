import { trpc } from "@/providers/trpc";

// One place for "who is signed in" and "is Google sign-in set up at all".
export function useAuth() {
  const utils = trpc.useUtils();
  const config = trpc.auth.config.useQuery(undefined, { staleTime: Infinity, retry: 1 });
  const me = trpc.auth.me.useQuery(undefined, { retry: false });
  const refresh = () => utils.auth.me.invalidate();
  const google = trpc.auth.google.useMutation({ onSuccess: refresh });
  const login = trpc.auth.login.useMutation({ onSuccess: refresh });
  const register = trpc.auth.register.useMutation({ onSuccess: refresh });
  const logout = trpc.auth.logout.useMutation({ onSuccess: refresh });

  const clientId = config.data?.googleClientId ?? null;
  return {
    clientId,
    ready: config.isSuccess,
    user: me.data ?? null,
    meLoading: me.isLoading,
    login: (v: { login: string; password: string }) => login.mutateAsync(v),
    register: (v: { login: string; password: string }) => register.mutateAsync(v),
    signInWithCredential: (credential: string) => google.mutateAsync({ credential }),
    signingIn: google.isPending,
    signInError: google.error,
    signOut: () => logout.mutateAsync(),
  };
}
