export type AuthContextType = {
  token: string | null;
  loading: boolean;
  signIn: (token: string) => void;
  signOut: () => Promise<void>;
};
