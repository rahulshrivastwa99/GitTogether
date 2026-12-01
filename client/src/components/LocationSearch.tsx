import { useState, useEffect, useRef } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface LocationSearchProps {
  onSelect: (data: { name: string; lat: number; lng: number }) => void;
  onTextChange?: (value: string) => void;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
}

export default function LocationSearch({
  onSelect,
  onTextChange,
  defaultValue = "",
  placeholder = "Search your College/University...",
  className = "",
}: LocationSearchProps) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const skipNextFetchRef = useRef(false);

  useEffect(() => {
    if (defaultValue && defaultValue !== query) {
      skipNextFetchRef.current = true;
      setQuery(defaultValue);
    }
  }, [defaultValue]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounce Logic: Wait 450ms after typing before searching
  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const controller = new AbortController();
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length > 2) {
        setLoading(true);
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
            { signal: controller.signal }
          );
          const data = await response.json();
          if (Array.isArray(data)) {
            setResults(data);
            setShowDropdown(data.length > 0);
          }
        } catch {
          // Silently ignore abort/network errors so offline typing still works
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 450);

    return () => {
      clearTimeout(delayDebounceFn);
      controller.abort();
    };
  }, [query]);

  const handleSelect = (place: any) => {
    const shortName = place.display_name.split(",")[0];
    skipNextFetchRef.current = true;
    setQuery(shortName);
    setShowDropdown(false);

    onSelect({
      name: place.display_name,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
    });
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Input
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            onTextChange?.(val);
          }}
          onFocus={() => {
            if (results.length > 0) setShowDropdown(true);
          }}
          className={`pl-9 bg-background dark:bg-black/30 border-border dark:border-white/15 text-foreground placeholder:text-muted-foreground ${className}`}
        />
        {loading && (
          <div className="absolute right-3 top-3">
            <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
          </div>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <Card className="absolute z-50 w-full mt-2 bg-card border border-border shadow-xl max-h-60 overflow-y-auto">
          {results.map((place) => (
            <div
              key={place.place_id}
              onClick={() => handleSelect(place)}
              className="p-3 hover:bg-muted/60 cursor-pointer flex items-start gap-3 transition-colors border-b border-border last:border-0"
            >
              <MapPin className="w-4 h-4 text-primary mt-1 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {place.display_name.split(",")[0]}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {place.display_name}
                </p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}