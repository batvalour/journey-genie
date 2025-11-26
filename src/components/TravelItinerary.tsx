import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MapPin, Calendar, DollarSign, Heart, Save, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import MapDirections from "./MapDirections";

interface TravelItineraryProps {
  plan: {
    destination: string;
    startDate: string;
    endDate: string;
    budget: string;
    interests: string[];
    itinerary: any;
  };
  onSaved?: () => void;
}

const TravelItinerary = ({ plan, onSaved }: TravelItineraryProps) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    setIsSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to save your travel plan.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.from('travel_plans').insert({
        user_id: user.id,
        destination: plan.destination,
        start_date: plan.startDate,
        end_date: plan.endDate,
        budget: plan.budget,
        interests: plan.interests,
        itinerary: plan.itinerary,
      });

      if (error) throw error;

      setIsSaved(true);
      toast({
        title: "Plan Saved!",
        description: "Your travel plan has been saved successfully.",
      });

      if (onSaved) onSaved();
    } catch (error: any) {
      console.error('Error saving plan:', error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save travel plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderDayPlan = (day: any, index: number) => (
    <div key={index} className="space-y-3">
      <h4 className="text-xl font-semibold text-primary flex items-center gap-2">
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm">
          {index + 1}
        </span>
        Day {index + 1}
        {day.title && ` - ${day.title}`}
      </h4>
      
      <div className="pl-10 space-y-4">
        {day.activities?.map((activity: any, actIndex: number) => (
          <div key={actIndex} className="space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-accent mt-2" />
              <div className="flex-1">
                <p className="font-medium text-foreground">{activity.time}</p>
                <p className="text-sm text-muted-foreground">{activity.activity}</p>
                {activity.description && (
                  <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {day.meals && (
          <div className="mt-3 p-3 rounded-lg bg-muted/50">
            <p className="text-sm font-medium">Dining Suggestions:</p>
            <p className="text-sm text-muted-foreground">{day.meals}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Card className="w-full max-w-4xl mx-auto backdrop-blur-sm bg-card/95 shadow-[var(--shadow-travel)] border-border/50">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold flex items-center gap-2">
              <MapPin className="w-7 h-7 text-primary" />
              {plan.destination}
            </CardTitle>
            <CardDescription className="text-base space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                {plan.budget}
              </div>
            </CardDescription>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving || isSaved}
            variant="outline"
            className="gap-2 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-travel)] transition-all"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : "Save Plan"}
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {plan.interests.map((interest, index) => (
            <Badge key={index} variant="secondary" className="gap-1">
              <Heart className="w-3 h-3" />
              {interest}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="pt-6 space-y-6">
        {/* Map and Directions */}
        <MapDirections 
          destination={plan.destination}
          activities={plan.itinerary.days?.flatMap((day: any) => 
            day.activities?.map((act: any) => ({
              location: act.location,
              activity: act.activity
            }))
          )}
        />
        {plan.itinerary.overview && (
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h3 className="font-semibold text-lg mb-2 text-primary">Trip Overview</h3>
            <p className="text-muted-foreground">{plan.itinerary.overview}</p>
          </div>
        )}

        <div className="space-y-6">
          <h3 className="text-2xl font-bold">Daily Itinerary</h3>
          {plan.itinerary.days?.map((day: any, index: number) => (
            <div key={index}>
              {renderDayPlan(day, index)}
              {index < plan.itinerary.days.length - 1 && <Separator className="my-6" />}
            </div>
          ))}
        </div>

        {plan.itinerary.tips && plan.itinerary.tips.length > 0 && (
          <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
            <h3 className="font-semibold text-lg mb-3 text-accent">Travel Tips</h3>
            <ul className="space-y-2">
              {plan.itinerary.tips.map((tip: string, index: number) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-accent mt-0.5">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TravelItinerary;
