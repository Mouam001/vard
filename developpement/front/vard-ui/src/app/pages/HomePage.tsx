import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import imagelogo from "../assets/image-logo.png";
import { useEffect, useState } from "react";
import { FileText, TrendingDown, Shield, CheckCircle } from "lucide-react";

// Counter Component
function Counter({ target, suffix }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = target / (duration / 16);

    const counter = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(counter);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(counter);
  }, [target]);

  return <span>{count}{suffix}</span>;
}

// Motion variants
const fadeUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.2 } }
};

export function HomePage() {
  const { user } = useAuth();

  return (
      <div className="min-h-screen font-sans bg-green-50">

        {/* Navbar */}
        <nav className="fixed top-0 left-0 w-full z-50 bg-white/30 backdrop-blur-lg shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <a href="/" className="flex items-center gap-2">
              <img src={imagelogo} alt="VARD" className="h-10 w-auto"/>
            </a>
            <div className="flex gap-4">
              {user ? (
                  <Link to="/diagnostic"><Button>Accéder</Button></Link>
              ) : (
                  <>
                    <Link to="/login"><Button variant="ghost">Connexion</Button></Link>
                    <Link to="/login?register=true"><Button>S'inscrire</Button></Link>
                  </>
              )}
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="relative pt-32 pb-20 text-center px-6 bg-green-50">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto">
            <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl font-extrabold mb-6 text-gray-900">
              Transformez votre logement <br /> en investissement durable
            </motion.h1>
            <motion.p variants={fadeUp} className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto">
              Notre assistant intelligent vous aide à anticiper la rénovation énergétique de votre maison.
            </motion.p>
            <motion.div variants={fadeUp} className="flex justify-center gap-4">
              <Link to={user ? "/diagnostic" : "/login?register=true"}>
                <Button size="lg" className="px-10 py-4 text-lg">Démarrer</Button>
              </Link>
              <a href="#features"><Button size="lg" variant="outline" className="px-10 py-4 text-lg">En savoir plus</Button></a>
            </motion.div>
          </motion.div>
        </section>

        {/* Features */}
        <section id="features" className="py-32 bg-green-50">
          <div className="max-w-7xl mx-auto px-6 text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Fonctionnalités avancées</h2>
            <p className="text-gray-700 text-xl">Tout ce dont vous avez besoin pour améliorer votre performance énergétique.</p>
          </div>

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 px-6">
            {[
              {icon: FileText, title: "Assistant conversationnel", color: "blue", desc:"Dialogue intuitif étape par étape."},
              {icon: TrendingDown, title:"Recommandations personnalisées", color:"green", desc:"Conseils sur mesure pour votre logement."},
              {icon: Shield, title:"Analyse photo", color:"teal", desc:"Analyse précise grâce aux photos."},
              {icon: CheckCircle, title:"Export PDF", color:"blue", desc:"Conservez et partagez vos diagnostics."}
            ].map((f,i)=> {
              const Icon = f.icon;
              return (
                  <motion.div key={i} whileHover={{ scale:1.05, y:-5 }} transition={{type:"spring", stiffness:200}} className="bg-white p-8 rounded-3xl shadow-lg text-center">
                    <div className={`w-16 h-16 rounded-full bg-${f.color}-100 flex items-center justify-center mx-auto mb-4`}>
                      <Icon className={`w-8 h-8 text-${f.color}-600`} />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                    <p className="text-gray-700">{f.desc}</p>
                  </motion.div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="py-32 bg-green-50">
          <div className="max-w-7xl mx-auto px-6 text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Comment ça marche ?</h2>
            <p className="text-gray-700 text-xl">Simple, rapide et efficace</p>
          </div>
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 px-6">
            {["Inscrivez-vous","Répondez aux questions","Obtenez votre DPE","Améliorez"].map((step,i)=>(
                <motion.div key={i} initial={{opacity:0, y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.2}} className="bg-white p-8 rounded-3xl shadow-lg text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">{i+1}</div>
                  <h3 className="text-lg font-semibold mb-2">{step}</h3>
                  <p className="text-gray-700">
                    {i===0 && "Créez votre compte rapidement."}
                    {i===1 && "Notre assistant vous guide."}
                    {i===2 && "Recevez instantanément votre estimation."}
                    {i===3 && "Suivez les recommandations et améliorez votre logement."}
                  </p>
                </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="py-32 bg-green-50 text-white text-center px-6">
          <motion.h2 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Prêt à optimiser votre logement ?</motion.h2>
          <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="text-xl mb-8 text-gray-800">Rejoignez des milliers d'utilisateurs qui améliorent leur performance énergétique.</motion.p>
          <Link to={user ? "/diagnostic" : "/login?register=true"}>
            <motion.button whileHover={{scale:1.05}} className="bg-white text-green-600 font-bold px-10 py-4 rounded-full shadow-lg text-lg">Commencer maintenant</motion.button>
          </Link>
        </section>

        {/* Footer */}
        <footer className="bg-green-100 text-green-900 py-12 px-6 text-center">
          <div className="flex justify-center mb-4">
            <img src={logo} alt="VARD" className="h-12 w-auto"/>
          </div>
          <p className="text-green-700 mb-2">Estimation intelligente de la performance énergétique</p>
          <p className="text-sm text-green-600">© 2026 VARD | Tous droits réservés.</p>
        </footer>
      </div>
  )
}