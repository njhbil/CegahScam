import { createContext, useContext } from "react";

export type AuthContextType = {
  IsLoggedIn: boolean;
  username: string | null;
  avatar: string;
  photo: string | null;
  login: (username: string) => void;
  logout: () => void;
  setAvatar: (id: string) => void;
  setPhoto: (dataUrl: string | null) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const LOGGED_OUT_KEY = "cegahscam:logged-out";

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
