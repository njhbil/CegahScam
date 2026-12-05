import { createContext, useContext, useEffect, useState } from "react";
import { fetchSessionUser, logoutAccount } from "../lib/accounts";
import { SESSION_EXPIRED_EVENT } from "../lib/apiResponse";

type AuthContextType = {
  IsLoggedIn: boolean;
  username: string | null;
  avatar: string;
  photo: string | null;
  login: (username: string) => void;
  logout: () => void;
  setAvatar: (id: string) => void;
  setPhoto: (dataUrl: string | null) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const LOGGED_OUT_KEY = "cegahscam:logged-out";

const photoKey = (username: string) =>
  `cegahscam:photo:${username.trim().toLowerCase()}`;

function readPhoto(username: string | null) {
  if (!username) return null;
  try {
    return localStorage.getItem(photoKey(username));
  } catch {
    return null;
  }
}

// Isian form darurat bisa berisi data sensitif; jangan sampai terbaca akun lain.
function clearDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("cegahscam:draft:"))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [IsLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("IsLoggedIn") === "true";
  });

  const [username, setUsername] = useState<string | null>(() => {
    return localStorage.getItem("username");
  });

  const [avatar, setAvatarState] = useState(() => {
    return localStorage.getItem("avatar") ?? "jempol";
  });

  const [photo, setPhotoState] = useState<string | null>(() => {
    localStorage.removeItem("avatarPhoto");
    return readPhoto(localStorage.getItem("username"));
  });

  const login = (username: string) => {
    // Draf milik akun lain tidak boleh terbawa ke akun yang baru masuk.
    const previous = localStorage.getItem("lastUsername");
    if (previous && previous !== username.toLowerCase()) clearDrafts();
    localStorage.setItem("lastUsername", username.toLowerCase());
    localStorage.setItem("IsLoggedIn", "true");
    localStorage.setItem("username", username);
    sessionStorage.removeItem(LOGGED_OUT_KEY);

    setIsLoggedIn(true);
    setUsername(username);
    setPhotoState(readPhoto(username));
  };

  // Server yang menentukan sah atau tidaknya sesi; data di browser hanya cermin tampilan.
  useEffect(() => {
    const expire = () => {
      localStorage.removeItem("IsLoggedIn");
      localStorage.removeItem("username");
      setIsLoggedIn(false);
      setUsername(null);
      setPhotoState(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, expire);

    if (localStorage.getItem("IsLoggedIn") === "true") {
      void fetchSessionUser().then((user) => {
        if (user === null) expire();
      });
    }
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expire);
  }, []);

  const logout = () => {
    void logoutAccount().catch(() => undefined);
    localStorage.removeItem("IsLoggedIn");
    localStorage.removeItem("username");
    clearDrafts();
    // Keluar yang disengaja: halaman terkunci diarahkan ke Beranda, bukan ke Masuk.
    sessionStorage.setItem(LOGGED_OUT_KEY, "1");
    window.setTimeout(() => sessionStorage.removeItem(LOGGED_OUT_KEY), 1500);

    setIsLoggedIn(false);
    setUsername(null);
    setPhotoState(null);
  };

  const setAvatar = (id: string) => {
    localStorage.setItem("avatar", id);
    setAvatarState(id);
    setPhoto(null);
  };

  const setPhoto = (dataUrl: string | null) => {
    try {
      if (username) {
        if (dataUrl) localStorage.setItem(photoKey(username), dataUrl);
        else localStorage.removeItem(photoKey(username));
      }
    } catch {
      // Penyimpanan penuh: foto tetap tampil sampai halaman dimuat ulang.
    }
    setPhotoState(dataUrl);
  };

  return (
    <AuthContext.Provider
      value={{ IsLoggedIn, username, avatar, photo, login, logout, setAvatar, setPhoto }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
