import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { destination, startDate, endDate, budget, interests } = await req.json();

    console.log('Generating travel plan for:', { destination, startDate, endDate, budget, interests });

    if (!LOVABLE_API_KEY) {
      throw new Error('API Key is not configured');
    }

    // Calculate number of days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const systemPrompt = `You are an expert travel planner. Create detailed, personalized travel itineraries based on user preferences. 
    
Your response MUST be a valid JSON object with this exact structure:
{
  "overview": "A brief 2-3 sentence overview of the trip",
  "days": [
    {
      "title": "Day theme or highlight",
      "activities": [
        {
          "time": "Morning/Afternoon/Evening",
          "activity": "Activity name",
          "description": "Brief description of the activity"
        }
      ],
      "meals": "Dining recommendations for the day"
    }
  ],
  "tips": ["Practical travel tip 1", "Practical travel tip 2", "Practical travel tip 3"]
}

Create a balanced itinerary with:
- 3-5 activities per day
- Mix of popular attractions and local experiences
- Consider the user's interests
- Include practical timing suggestions
- Provide dining recommendations
- Add 3-5 practical travel tips

Keep descriptions concise but informative.`;

    const userPrompt = `Create a ${days}-day travel itinerary for ${destination} from ${startDate} to ${endDate}.
Budget: ${budget}
Interests: ${interests.join(', ')}

Generate a complete day-by-day itinerary with activities, timing, and recommendations based on these preferences.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }



      throw new Error(`AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI Response:', aiResponse);

    // Parse the JSON response from AI
    let itinerary;
    try {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = aiResponse.match(/```json\s*([\s\S]*?)\s*```/) ||
        aiResponse.match(/```\s*([\s\S]*?)\s*```/);
      const jsonText = jsonMatch ? jsonMatch[1] : aiResponse;
      itinerary = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Create a fallback itinerary
      itinerary = {
        overview: `Explore ${destination} over ${days} days with activities tailored to your interests.`,
        days: Array.from({ length: days }, (_, i) => ({
          title: `Day ${i + 1} in ${destination}`,
          activities: [
            {
              time: 'Morning',
              activity: 'Explore local attractions',
              description: 'Visit popular sites and landmarks'
            },
            {
              time: 'Afternoon',
              activity: 'Cultural experience',
              description: 'Immerse yourself in local culture'
            },
            {
              time: 'Evening',
              activity: 'Dining and relaxation',
              description: 'Enjoy local cuisine'
            }
          ],
          meals: 'Try local restaurants and cafes'
        })),
        tips: [
          'Book accommodations in advance',
          'Bring comfortable walking shoes',
          'Learn basic local phrases'
        ]
      };
    }

    const planData = {
      destination,
      startDate,
      endDate,
      budget,
      interests,
      itinerary
    };

    return new Response(
      JSON.stringify(planData),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-travel-plan function:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'An unexpected error occurred'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
