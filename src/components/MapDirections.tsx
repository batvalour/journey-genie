import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navigation, Maximize2, Minimize2 } from 'lucide-react';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';

interface MapDirectionsProps {
  destination: string;
  activities?: Array<{ location?: string; activity: string }>;
}

const MapDirections = ({ destination, activities }: MapDirectionsProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const { isLoaded } = useGoogleMaps();

  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;

    // Initialize map
    const map = new google.maps.Map(mapRef.current, {
      zoom: 12,
      center: { lat: 0, lng: 0 },
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
    });

    mapInstanceRef.current = map;

    // Geocode the destination
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: destination }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const location = results[0].geometry.location;
        map.setCenter(location);

        // Add marker for destination
        new google.maps.Marker({
          map,
          position: location,
          title: destination,
          icon: {
            url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
          }
        });

        // Add markers for activities if available
        if (activities && activities.length > 0) {
          activities.forEach((activity, index) => {
            if (activity.location) {
              geocoder.geocode({ address: `${activity.location}, ${destination}` }, (actResults, actStatus) => {
                if (actStatus === 'OK' && actResults && actResults[0]) {
                  new google.maps.Marker({
                    map,
                    position: actResults[0].geometry.location,
                    title: activity.activity,
                    label: (index + 1).toString(),
                  });
                }
              });
            }
          });
        }
      }
    });

    return () => {
      mapInstanceRef.current = null;
    };
  }, [isLoaded, destination, activities]);

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
    window.open(url, '_blank');
  };

  if (!isLoaded) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Loading map...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`backdrop-blur-sm bg-card/95 shadow-[var(--shadow-travel)] border-border/50 transition-all ${isExpanded ? 'fixed inset-4 z-50' : ''}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-primary" />
            Map & Directions
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleGetDirections}
              className="gap-2"
            >
              <Navigation className="w-4 h-4" />
              Get Directions
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div 
          ref={mapRef}
          className={`rounded-lg border border-border ${isExpanded ? 'h-[calc(100vh-12rem)]' : 'h-[400px]'} w-full`}
        />
      </CardContent>
    </Card>
  );
};

export default MapDirections;
