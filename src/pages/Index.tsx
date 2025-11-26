import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plane, BookMarked, LogOut, User } from "lucide-react";
import TravelPlannerForm from "@/components/TravelPlannerForm";
import TravelItinerary from "@/components/TravelItinerary";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-travel.jpg";

const Index = () => {
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check authentication state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed Out",
      description: "You have been signed out successfully.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Plane className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold bg-[var(--gradient-hero)] bg-clip-text text-transparent">
              Travel Planner
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => navigate('/saved-plans')}
                  className="gap-2"
                >
                  <BookMarked className="w-4 h-4" />
                  My Plans
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Button
                onClick={() => navigate('/auth')}
                className="gap-2"
              >
                <User className="w-4 h-4" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="relative h-[500px] bg-cover bg-center flex items-center justify-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-background" />
        <div className="relative z-10 text-center space-y-6 px-4 max-w-4xl">
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white drop-shadow-2xl">
            Your Next Adventure Awaits
          </h2>
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-lg">
            AI-powered travel planning tailored to your dreams
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {!generatedPlan ? (
          <TravelPlannerForm onPlanGenerated={setGeneratedPlan} />
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setGeneratedPlan(null)}
                className="gap-2"
              >
                <Plane className="w-4 h-4" />
                Plan Another Trip
              </Button>
            </div>
            <TravelItinerary
              plan={generatedPlan}
              onSaved={() => {
                toast({
                  title: "Plan Saved!",
                  description: "View all your plans in My Plans section.",
                });
              }}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30 mt-20">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>© 2024 Travel Planner. Explore the world with confidence.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
