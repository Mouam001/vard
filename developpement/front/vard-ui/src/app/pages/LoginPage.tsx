import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Home, Mail, Lock, User, ArrowLeft } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";
import { Toaster } from "../components/ui/sonner";
import logo from "../assets/image-logo.png";


export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, signup, user } = useAuth();
  
  const [isRegister, setIsRegister] = useState(searchParams.get("register") === "true");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Si l'utilisateur est déjà connecté, rediriger vers l'application
    if (user) {
      navigate("/diagnostic");
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isRegister) {
        // Validation pour l'inscription
        if (!formData.name.trim()) {
          toast.error("Veuillez entrer votre nom");
          setIsLoading(false);
          return;
        }

        if (!formData.email.trim() || !formData.email.includes("@")) {
          toast.error("Veuillez entrer une adresse email valide");
          setIsLoading(false);
          return;
        }

        if (formData.password.length < 6) {
          toast.error("Le mot de passe doit contenir au moins 6 caractères");
          setIsLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          toast.error("Les mots de passe ne correspondent pas");
          setIsLoading(false);
          return;
        }

        await signup(formData.name, formData.email, formData.password);
        toast.success("Inscription réussie ! Bienvenue 🎉");
        navigate("/diagnostic");
      } else {
        // Connexion
        if (!formData.email.trim() || !formData.password.trim()) {
          toast.error("Veuillez remplir tous les champs");
          setIsLoading(false);
          return;
        }

        await login(formData.email, formData.password);
        toast.success("Connexion réussie ! 🎉");
        navigate("/diagnostic");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.message || "Une erreur s'est produite");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      {/* Back to home button */}
      <Link 
        to="/" 
        className="absolute top-4 left-4 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour à l'accueil</span>
      </Link>

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-3">
          <div className="flex justify-center mb-2">
              <a href="/" className="flex items-center gap-2">
                <img src={logo} alt="VARD" className="h-10 w-10"/>
              </a>
          </div>
          <CardTitle className="text-2xl text-center">
            {isRegister ? "Créer un compte" : "Connexion"}
          </CardTitle>
          <CardDescription className="text-center">
            {isRegister 
              ? "Rejoignez VARD et obtenez votre pré-diagnostic énergétique"
              : "Accédez à vos estimations avec VARD"
            }
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Jean Dupont"
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Adresse email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
            </div>

            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isRegister ? "Inscription..." : "Connexion..."}</span>
                </div>
              ) : (
                <span>{isRegister ? "S'inscrire" : "Se connecter"}</span>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
              disabled={isLoading}
            >
              {isRegister 
                ? "Vous avez déjà un compte ? Connectez-vous" 
                : "Pas encore de compte ? Inscrivez-vous"
              }
            </button>
          </div>

          {isRegister && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-xs text-blue-800 text-center">
                ℹ️ Vos données sont sécurisées avec Supabase. 
                Synchronisation automatique entre tous vos appareils.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      <Toaster />
    </div>
  );
}