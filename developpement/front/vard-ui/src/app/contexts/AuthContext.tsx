import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount (LOCAL MODE)
  useEffect(() => {
    const checkSession = () => {
      const storedUser = localStorage.getItem("dpe_user");
      
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          console.log("✅ Session restaurée en mode local pour:", userData.email);
        } catch (error) {
          console.error("❌ Erreur de parsing du user stocké:", error);
          localStorage.removeItem("dpe_user");
        }
      } else {
        console.log("ℹ️ Aucune session locale trouvée");
      }
      
      setLoading(false);
    };

    checkSession();
  }, []);

  const signup = async (name: string, email: string, password: string) => {
    try {
      // MODE DÉMO LOCAL - Pas d'appel API
      console.log("📝 Inscription en mode démo local...");
      
      // Simuler un délai réseau
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Vérifier si l'email existe déjà
      const existingUsers = JSON.parse(localStorage.getItem("dpe_all_users") || "[]");
      const emailExists = existingUsers.some((u: User) => u.email === email);
      
      if (emailExists) {
        throw new Error("Cet email est déjà utilisé");
      }
      
      // Créer le nouvel utilisateur
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        name,
        createdAt: new Date().toISOString(),
      };
      
      // Stocker l'utilisateur
      existingUsers.push(newUser);
      localStorage.setItem("dpe_all_users", JSON.stringify(existingUsers));
      localStorage.setItem("dpe_user", JSON.stringify(newUser));
      
      setUser(newUser);
      console.log("✅ Utilisateur créé en mode local:", newUser.email);
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // MODE DÉMO LOCAL - Pas d'appel API
      console.log("🔐 Connexion en mode démo local...");
      
      // Simuler un délai réseau
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Chercher l'utilisateur dans le localStorage
      const existingUsers = JSON.parse(localStorage.getItem("dpe_all_users") || "[]");
      const foundUser = existingUsers.find((u: User) => u.email === email);
      
      if (!foundUser) {
        throw new Error("Email ou mot de passe incorrect");
      }
      
      // En mode démo, on accepte tous les mots de passe
      // (dans un vrai système, on vérifierait le hash du mot de passe)
      
      localStorage.setItem("dpe_user", JSON.stringify(foundUser));
      setUser(foundUser);
      console.log("✅ Utilisateur connecté en mode local:", foundUser.email);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("dpe_user");
    setUser(null);
    console.log("👋 Déconnexion en mode local");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}