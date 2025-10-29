"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

export type EventMapProps = {
  coordinates?: { lat: number; lng: number } | null;
  title?: string;
  height?: number;
  className?: string;
};

const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;

export default function EventMap({
  coordinates,
  title,
  height = 320,
  className,
}: EventMapProps) {
  const isValid = !!(coordinates && !(coordinates.lat === 0 && coordinates.lng === 0));
  const [mapsScriptLoaded, setMapsScriptLoaded] = useState(false);
  const [markerLibReady, setMarkerLibReady] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  // If Google Maps is already on the page (client navigation), mark as loaded
  useEffect(() => {
    if ((window as any).google?.maps) {
      setMapsScriptLoaded(true);
    }
  }, []);

  // Load "marker" library after script
  useEffect(() => {
    if (!mapsScriptLoaded) return;
    let cancelled = false;
    (async () => {
      try {
        // If marker library already present, just mark ready
        if ((google as any).maps?.marker?.AdvancedMarkerElement) {
          if (!cancelled) setMarkerLibReady(true);
          return;
        }
        await (google as any).maps.importLibrary("marker");
        if (!cancelled) setMarkerLibReady(true);
      } catch (e) {
        console.error("Falha ao carregar biblioteca 'marker':", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mapsScriptLoaded]);

  // Initialize/update map when coordinates available
  useEffect(() => {
    if (!isValid) return;
    if (!(window as any).google?.maps) return;
    if (!markerLibReady) return;

    const center = { lat: coordinates!.lat, lng: coordinates!.lng };

    if (!mapInstanceRef.current && mapContainerRef.current) {
      const options: google.maps.MapOptions = {
        center,
        zoom: 16,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      };
      if (MAP_ID) {
        (options as any).mapId = MAP_ID;
      }
      mapInstanceRef.current = new google.maps.Map(mapContainerRef.current, options);
    } else {
      mapInstanceRef.current?.setCenter(center);
    }

    if (!markerRef.current) {
      markerRef.current = new google.maps.marker.AdvancedMarkerElement({
        position: center,
        map: mapInstanceRef.current!,
        title: title || "Local do evento",
      });
    } else {
      markerRef.current.position = center;
      markerRef.current.title = title || "Local do evento";
    }
  }, [coordinates?.lat, coordinates?.lng, title, markerLibReady]);

  if (!isValid) return null;

  return (
    <div className={className}>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&v=weekly`}
        strategy="afterInteractive"
        onLoad={() => setMapsScriptLoaded(true)}
      />
      <div
        ref={mapContainerRef}
        style={{ width: "100%", height }}
        className="rounded-2xl border overflow-hidden"
      />
    </div>
  );
}
