"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { MapPinIcon } from "lucide-react";
import type { LocationData } from "@/lib/validator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type Props = {
  value?: LocationData | null;
  onChange: (location: LocationData | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

type Coordinates = { lat: number; lng: number };
type Prediction = {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
  types?: string[];
  coordinates?: Coordinates;
  formattedAddress?: string;
};

type AutocompleteResponse = {
  predictions: Prediction[];
  status?: string;
};

export default function AutocompleteInput({
  value,
  onChange,
  placeholder = "Digite o endereço do evento",
  className,
  disabled = false,
}: Props) {
  const [input, setInput] = useState<string>(() => value?.address || "");
  const [suggestions, setSuggestions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isSelectingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSelectedValueRef = useRef<string>("");

  // Sync external value to input only when not actively selecting
  useEffect(() => {
    if (isSelectingRef.current) return;
    
    const next = (value?.formattedAddress || value?.address || "").toString();
    
    // Only update if it's different from what we just selected
    if (next && next !== lastSelectedValueRef.current) {
      setInput(next);
      lastSelectedValueRef.current = next;
    }
  }, [value?.address, value?.formattedAddress]);

  // Debounced autocomplete fetch
  useEffect(() => {
    if (disabled) return;
    if (!input || input.trim().length < 3) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const ctrl = new AbortController();
    abortControllerRef.current = ctrl;

    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/autocomplete?input=${encodeURIComponent(input.trim())}`,
          { signal: ctrl.signal }
        );
        const data: AutocompleteResponse = await res.json();
        const preds = data.predictions || [];
        setSuggestions(preds);
        setOpen(preds.length > 0);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        console.error("Erro ao buscar sugestões:", e);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [input, disabled]);

  // Close popover on outside click
  useEffect(() => {
    function onDocClick(ev: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(ev.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setInput(v);
    if (v && v.trim().length > 0) {
      onChange({ address: v, formattedAddress: v });
    } else {
      onChange(null);
    }
  };

  const buildLocationData = useCallback((p: Prediction): LocationData => ({
    address: p.structured_formatting?.main_text || p.description || "",
    placeId: p.place_id,
    coordinates: p.coordinates,
    formattedAddress: p.formattedAddress || p.description,
    addressComponents: {},
  }), []);

  const handleSelect = useCallback(async (p: Prediction) => {
    // Prevent double-clicks in React Strict Mode
    if (isSelectingRef.current) return;
    isSelectingRef.current = true;
    
    // Close popover immediately to prevent interaction issues
    setOpen(false);
    setSuggestions([]);
    
    let loc = buildLocationData(p);
    const needsResolve = !loc.coordinates || (loc.coordinates.lat === 0 && loc.coordinates.lng === 0);
    
    if (needsResolve && p.place_id) {
      try {
        const res = await fetch(`/api/place-details?place_id=${encodeURIComponent(p.place_id)}`);
        if (res.ok) {
          const data = await res.json();
          if (data?.coordinates) {
            loc = {
              ...loc,
              coordinates: data.coordinates,
              formattedAddress: data.formattedAddress || loc.formattedAddress,
            };
          }
        }
      } catch (e) {
        console.warn("Falha ao resolver detalhes do lugar", e);
      }
    }
    
    // Update display text and form value
    const displayText = loc.formattedAddress || p.description;
    lastSelectedValueRef.current = displayText;
    setInput(displayText);
    onChange(loc);
    
    // Reset selection flag after a brief delay
    setTimeout(() => {
      isSelectingRef.current = false;
    }, 150);
  }, [buildLocationData, onChange]);

  return (
    <div className="relative w-full" ref={containerRef}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative w-full">
            <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={input}
              onChange={handleChange}
              placeholder={placeholder}
              disabled={disabled}
              className={cn("pl-9", className)}
              onFocus={() => suggestions.length > 0 && setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              autoComplete="off"
            />
          </div>
        </PopoverTrigger>
        {open && (
          <PopoverContent
            align="start"
            side="bottom"
            className="p-0 w-[var(--radix-popover-trigger-width)] z-50"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="max-h-64 overflow-auto">
              {loading && (
                <div className="px-3 py-2 text-sm text-gray-500">Buscando…</div>
              )}
              {!loading &&
                suggestions.map((s) => (
                  <button
                    key={s.place_id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(s);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-100"
                  >
                    <div className="text-sm font-medium">
                      {s.structured_formatting?.main_text || s.description}
                    </div>
                    {s.structured_formatting?.secondary_text && (
                      <div className="text-xs text-gray-600">
                        {s.structured_formatting.secondary_text}
                      </div>
                    )}
                  </button>
                ))}
            </div>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}
 
