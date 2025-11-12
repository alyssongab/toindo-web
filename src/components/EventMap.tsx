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
  const [debugInfo, setDebugInfo] = useState<{ initAttempts: number; lastCenter?: { lat: number; lng: number } } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  // If Google Maps is already on the page (client navigation), mark as loaded
  useEffect(() => {
    if (typeof google !== 'undefined' && google.maps) setMapsScriptLoaded(true);
  }, []);

  // Initialize/update map when coordinates available
  useEffect(() => {
    if (!isValid) return;
    if (typeof google === 'undefined' || !google.maps) return;
    // AdvancedMarkerElement comes from the marker library; we ensure it's available by adding
    // libraries=marker to the script URL below
    // @ ts-expect-error: marker namespace is provided by Google Maps JS API at runtime
    if (!google.maps.marker?.AdvancedMarkerElement) return;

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
        (options).mapId = MAP_ID;
      }
      mapInstanceRef.current = new google.maps.Map(mapContainerRef.current, options);
      if (process.env.NEXT_PUBLIC_DEBUG_MAP === 'true') {
        setDebugInfo((prev) => ({ initAttempts: (prev?.initAttempts || 0) + 1, lastCenter: center }));
      }
    } else {
      mapInstanceRef.current?.setCenter(center);
      if (process.env.NEXT_PUBLIC_DEBUG_MAP === 'true') {
        setDebugInfo((prev) => ({ initAttempts: (prev?.initAttempts || 0), lastCenter: center }));
      }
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
  }, [coordinates, isValid, title, mapsScriptLoaded]);

  if (!isValid) return null;

  return (
    <div className={className}>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&v=weekly&libraries=marker`}
        strategy="afterInteractive"
        onLoad={() => setMapsScriptLoaded(true)}
      />
      <div
        ref={mapContainerRef}
        style={{ width: "100%", height }}
        className="rounded-2xl border overflow-hidden"
      />
      {process.env.NEXT_PUBLIC_DEBUG_MAP === 'true' && debugInfo && (
        <div className="mt-2 text-[10px] bg-gray-900 text-gray-100 rounded p-2 space-y-1">
          <div>initAttempts: {debugInfo.initAttempts}</div>
          {debugInfo.lastCenter && (
            <div>center: {debugInfo.lastCenter.lat.toFixed(6)}, {debugInfo.lastCenter.lng.toFixed(6)}</div>
          )}
          <div>scriptLoaded: {String(mapsScriptLoaded)}</div>
        </div>
      )}
    </div>
  );
}
