import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import GooglePlacesAutocomplete from "./GooglePlacesAutocomplete";

interface TravelPlannerFormProps {
  onPlanGenerated: (plan: any) => void;
}

const TravelPlannerForm = ({ onPlanGenerated }: TravelPlannerFormProps) => {
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [interests, setInterests] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!destination || !startDate || !endDate || !budget || !interests) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to generate your travel plan.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const { data: functionData, error: functionError } = await supabase.functions.invoke(
        'generate-travel-plan',
        {
          body: {
            destination,
            startDate,
            endDate,
            budget,
            interests: interests.split(',').map(i => i.trim()),
          }
        }
      );

      if (functionError) throw functionError;

      toast({
        title: "Travel Plan Generated!",
        description: "Your personalized itinerary is ready.",
      });

      onPlanGenerated(functionData);
    } catch (error: any) {
      console.error('Error generating plan:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate travel plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto backdrop-blur-sm bg-card/95 shadow-[var(--shadow-travel)] border-border/50">
      <CardHeader>
        <CardTitle className="text-3xl font-bold bg-[var(--gradient-hero)] bg-clip-text text-transparent">
          Plan Your Dream Trip
        </CardTitle>
        <CardDescription className="text-base">
          Tell us your preferences and let AI create a personalized itinerary
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destination" className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Destination (with autocomplete)
            </Label>
            <GooglePlacesAutocomplete
              value={destination}
              onChange={setDestination}
              placeholder="Start typing a city name..."
              className="transition-all focus:shadow-[var(--shadow-soft)]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="pl-10 transition-all focus:shadow-[var(--shadow-soft)]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="pl-10 transition-all focus:shadow-[var(--shadow-soft)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget">Budget Range</Label>
            <Input
              id="budget"
              placeholder="e.g., $2000-3000, Budget-friendly, Luxury"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="transition-all focus:shadow-[var(--shadow-soft)]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interests">Interests (comma-separated)</Label>
            <Input
              id="interests"
              placeholder="e.g., Adventure, Food, Culture, History, Beach"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="transition-all focus:shadow-[var(--shadow-soft)]"
            />
          </div>

          <Button
            type="submit"
            disabled={isGenerating}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[var(--shadow-travel)] hover:shadow-[var(--shadow-glow)] transition-all"
          >
            {isGenerating ? (
              <>
                <span className="animate-pulse">Generating Your Adventure...</span>
              </>
            ) : (
              "Generate Travel Plan"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default TravelPlannerForm;
