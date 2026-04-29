import { MainLayout } from "../components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { ChatBubble } from "../components/chat/ChatBubble";
import { QuickActions } from "../components/chat/QuickActions";
import { DPEScaleModern } from "../components/diagnostic/DPEScaleModern";
import { StepIndicator } from "../components/diagnostic/StepIndicator";
import { RecommendationCard } from "../components/diagnostic/RecommendationCard";
import { DiagnosticCard } from "../components/diagnostic/DiagnosticCard";
import { Separator } from "../components/ui/separator";
import { Home, Sparkles, Zap, TrendingDown } from "lucide-react";

export function StyleGuidePage() {
  const demoSteps = [
    { label: "Étape 1", description: "Description 1" },
    { label: "Étape 2", description: "Description 2" },
    { label: "Étape 3", description: "Description 3" },
  ];

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
            Guide de Style
          </h1>
          <p className="text-gray-600">
            Découvrez tous les composants et styles de l'application VARD
          </p>
        </div>

        {/* Colors */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Palette de Couleurs</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-20 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg mb-3"></div>
                <p className="font-medium">Gradient Principal</p>
                <p className="text-xs text-gray-500">Emerald → Teal</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg mb-3"></div>
                <p className="font-medium">Secondaire</p>
                <p className="text-xs text-gray-500">Blue → Indigo</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-20 bg-gradient-to-r from-green-600 to-green-700 rounded-lg mb-3"></div>
                <p className="font-medium">DPE A-B</p>
                <p className="text-xs text-gray-500">Excellent</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="w-full h-20 bg-gradient-to-r from-red-600 to-red-700 rounded-lg mb-3"></div>
                <p className="font-medium">DPE F-G</p>
                <p className="text-xs text-gray-500">Mauvais</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Boutons</h2>
          <div className="flex flex-wrap gap-4">
            <Button className="bg-gradient-to-r from-emerald-600 to-teal-600">
              Primaire
            </Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondaire</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button disabled>Désactivé</Button>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon"><Home className="w-4 h-4" /></Button>
          </div>
        </section>

        <Separator />

        {/* Badges */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Badges</h2>
          <div className="flex flex-wrap gap-3">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge className="bg-emerald-600">Custom</Badge>
          </div>
        </section>

        <Separator />

        {/* Chat Components */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Composants Chat</h2>
          <Card className="p-6 space-y-4">
            <ChatBubble
              role="bot"
              content="Bonjour ! Je suis l'assistant DPE. Comment puis-je vous aider ?"
              timestamp={new Date()}
            />
            <ChatBubble
              role="user"
              content="Je voudrais faire un diagnostic de ma maison."
              timestamp={new Date()}
            />
            <QuickActions
              options={["Maison", "Appartement", "Autre"]}
              onSelect={() => {}}
            />
          </Card>
        </section>

        <Separator />

        {/* Step Indicator */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Indicateur de Progression</h2>
          <Card className="p-6">
            <StepIndicator currentStep={2} totalSteps={5} steps={demoSteps} />
          </Card>
        </section>

        <Separator />

        {/* DPE Scale */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Échelle DPE</h2>
          <Card className="p-6">
            <DPEScaleModern classe="C" consommation={185} showDetails />
          </Card>
        </section>

        <Separator />

        {/* Recommendation Cards */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Cards de Recommandations</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RecommendationCard
              titre="Isolation des combles"
              description="Améliorer l'isolation de la toiture pour réduire les déperditions"
              cout_estime="5000 €"
              impact_energetique="Fort"
            />
            <RecommendationCard
              titre="Installation thermostat"
              description="Optimiser la gestion du chauffage"
              cout_estime="200 €"
              impact_energetique="Faible"
            />
          </div>
        </section>

        <Separator />

        {/* Diagnostic Cards */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Diagnostic Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DiagnosticCard title="Informations" icon={Home}>
              <p className="text-gray-600">
                Card avec icône pour afficher des informations structurées.
              </p>
            </DiagnosticCard>
            <DiagnosticCard title="Énergie" icon={Zap}>
              <p className="text-gray-600">
                Personnalisable avec n'importe quelle icône Lucide.
              </p>
            </DiagnosticCard>
          </div>
        </section>

        <Separator />

        {/* Typography */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Typographie</h2>
          <Card className="p-6 space-y-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Titre H1</h1>
              <p className="text-sm text-gray-500">text-4xl font-bold</p>
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-2">Titre H2</h2>
              <p className="text-sm text-gray-500">text-3xl font-bold</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Titre H3</h3>
              <p className="text-sm text-gray-500">text-2xl font-bold</p>
            </div>
            <div>
              <p className="text-base mb-2">
                Texte normal. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
              <p className="text-sm text-gray-500">text-base</p>
            </div>
            <div>
              <p className="text-sm mb-2 text-gray-600">
                Texte secondaire. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
              <p className="text-sm text-gray-500">text-sm text-gray-600</p>
            </div>
          </Card>
        </section>

        <Separator />

        {/* Gradients */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Gradients de Texte</h2>
          <Card className="p-6 space-y-4">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Gradient Emerald → Teal
            </h3>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Gradient Blue → Indigo
            </h3>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Gradient Purple → Pink
            </h3>
          </Card>
        </section>

        <Separator />

        {/* Icons */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Icônes (Lucide React)</h2>
          <Card className="p-6">
            <div className="grid grid-cols-4 md:grid-cols-8 gap-6">
              <div className="flex flex-col items-center gap-2">
                <Home className="w-8 h-8 text-emerald-600" />
                <span className="text-xs text-gray-600">Home</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Sparkles className="w-8 h-8 text-emerald-600" />
                <span className="text-xs text-gray-600">Sparkles</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Zap className="w-8 h-8 text-emerald-600" />
                <span className="text-xs text-gray-600">Zap</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <TrendingDown className="w-8 h-8 text-emerald-600" />
                <span className="text-xs text-gray-600">TrendingDown</span>
              </div>
            </div>
          </Card>
        </section>

        {/* Footer */}
        <div className="text-center py-8 text-gray-500">
          <p>Guide de Style - VARD v2.0</p>
        </div>
      </div>
    </MainLayout>
  );
}