import { useState, useEffect, useRef, useMemo } from "react";
import { MapPin, Loader2, GraduationCap, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface LocationSearchProps {
  onSelect: (data: { name: string; lat: number; lng: number }) => void;
  onTextChange?: (value: string) => void;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
}

interface CollegeEntry {
  id: string;
  shortName: string;
  fullName: string;
  city: string;
  lat: number;
  lng: number;
  keywords: string;
}

const POPULAR_COLLEGES: CollegeEntry[] = [
  { id: "c-dtu", shortName: "Delhi Technological University (DTU)", fullName: "DTU, Bawana Road, New Delhi", city: "New Delhi", lat: 28.7499, lng: 77.1183, keywords: "dtu dce delhi technological university" },
  { id: "c-nsut", shortName: "NSUT Delhi", fullName: "Netaji Subhas University of Technology, Dwarka, New Delhi", city: "New Delhi", lat: 28.6102, lng: 77.0379, keywords: "nsut nsit netaji subhas dwarka delhi" },
  { id: "c-iiitd", shortName: "IIIT Delhi", fullName: "Indraprastha Institute of Information Technology, New Delhi", city: "New Delhi", lat: 28.5459, lng: 77.2732, keywords: "iiitd iiit delhi okhla" },
  { id: "c-iitd", shortName: "IIT Delhi", fullName: "Indian Institute of Technology Delhi, Hauz Khas", city: "New Delhi", lat: 28.5450, lng: 77.1926, keywords: "iitd iit delhi hauz khas" },
  { id: "c-iitb", shortName: "IIT Bombay", fullName: "Indian Institute of Technology Bombay, Powai, Mumbai", city: "Mumbai", lat: 19.1334, lng: 72.9133, keywords: "iitb iit bombay mumbai powai" },
  { id: "c-iitm", shortName: "IIT Madras", fullName: "Indian Institute of Technology Madras, Chennai", city: "Chennai", lat: 12.9915, lng: 80.2337, keywords: "iitm iit madras chennai" },
  { id: "c-iitk", shortName: "IIT Kanpur", fullName: "Indian Institute of Technology Kanpur, UP", city: "Kanpur", lat: 26.5123, lng: 80.2329, keywords: "iitk iit kanpur" },
  { id: "c-iitkgp", shortName: "IIT Kharagpur", fullName: "Indian Institute of Technology Kharagpur, WB", city: "Kharagpur", lat: 22.3149, lng: 87.3105, keywords: "iitkgp iit kharagpur" },
  { id: "c-iitr", shortName: "IIT Roorkee", fullName: "Indian Institute of Technology Roorkee, Uttarakhand", city: "Roorkee", lat: 29.8649, lng: 77.8965, keywords: "iitr iit roorkee" },
  { id: "c-iitg", shortName: "IIT Guwahati", fullName: "Indian Institute of Technology Guwahati, Assam", city: "Guwahati", lat: 26.1878, lng: 91.6916, keywords: "iitg iit guwahati" },
  { id: "c-iith", shortName: "IIT Hyderabad", fullName: "Indian Institute of Technology Hyderabad, Telangana", city: "Hyderabad", lat: 17.5947, lng: 78.1230, keywords: "iith iit hyderabad" },
  { id: "c-iitbhu", shortName: "IIT (BHU) Varanasi", fullName: "Indian Institute of Technology BHU, Varanasi", city: "Varanasi", lat: 25.2623, lng: 82.9894, keywords: "iitbhu iit bhu varanasi" },
  { id: "c-bits", shortName: "BITS Pilani", fullName: "Birla Institute of Technology & Science, Pilani", city: "Pilani", lat: 28.3588, lng: 75.5880, keywords: "bits pilani birla" },
  { id: "c-bitsg", shortName: "BITS Goa", fullName: "BITS Pilani KK Birla Goa Campus", city: "Goa", lat: 15.3911, lng: 73.8782, keywords: "bits goa" },
  { id: "c-bitsh", shortName: "BITS Hyderabad", fullName: "BITS Pilani Hyderabad Campus", city: "Hyderabad", lat: 17.5449, lng: 78.5718, keywords: "bits hyderabad" },
  { id: "c-vit", shortName: "VIT Vellore", fullName: "Vellore Institute of Technology, Tamil Nadu", city: "Vellore", lat: 12.9692, lng: 79.1559, keywords: "vit vellore institute technology" },
  { id: "c-vitc", shortName: "VIT Chennai", fullName: "Vellore Institute of Technology, Chennai", city: "Chennai", lat: 12.8406, lng: 80.1534, keywords: "vit chennai" },
  { id: "c-vitb", shortName: "VIT Bhopal", fullName: "VIT Bhopal University, Madhya Pradesh", city: "Bhopal", lat: 23.0775, lng: 76.8513, keywords: "vit bhopal" },
  { id: "c-srm", shortName: "SRM University (KTR)", fullName: "SRM Institute of Science and Technology, Kattankulathur", city: "Chennai", lat: 12.8230, lng: 80.0444, keywords: "srm ktr chennai ist" },
  { id: "c-mit", shortName: "Manipal Institute of Technology (MIT)", fullName: "MAHE Manipal, Karnataka", city: "Manipal", lat: 13.3525, lng: 74.7928, keywords: "mit manipal mahe muj jaipur" },
  { id: "c-muj", shortName: "Manipal University Jaipur (MUJ)", fullName: "Manipal University Jaipur, Rajasthan", city: "Jaipur", lat: 26.8439, lng: 75.5652, keywords: "muj manipal jaipur" },
  { id: "c-thapar", shortName: "Thapar University (TIET)", fullName: "Thapar Institute of Engineering & Technology, Patiala", city: "Patiala", lat: 30.3564, lng: 76.3647, keywords: "thapar tiet patiala" },
  { id: "c-amity", shortName: "Amity University Noida", fullName: "Amity University, Sector 125, Noida", city: "Noida", lat: 28.5441, lng: 77.3330, keywords: "amity noida sector 125" },
  { id: "c-lpu", shortName: "Lovely Professional University (LPU)", fullName: "LPU, Phagwara, Punjab", city: "Jalandhar", lat: 31.2554, lng: 75.7049, keywords: "lpu lovely professional punjab" },
  { id: "c-cu", shortName: "Chandigarh University (CU)", fullName: "Chandigarh University, Mohali, Punjab", city: "Mohali", lat: 30.7691, lng: 76.5759, keywords: "cu chandigarh university mohali" },
  { id: "c-bennett", shortName: "Bennett University", fullName: "Bennett University, Greater Noida", city: "Greater Noida", lat: 28.4506, lng: 77.5842, keywords: "bennett greater noida" },
  { id: "c-snu", shortName: "Shiv Nadar University (SNU)", fullName: "Shiv Nadar Institution of Eminence, Greater Noida", city: "Greater Noida", lat: 28.5267, lng: 77.5754, keywords: "snu shiv nadar greater noida" },
  { id: "c-galgotias", shortName: "Galgotias University", fullName: "Galgotias University, Greater Noida", city: "Greater Noida", lat: 28.3669, lng: 77.5413, keywords: "galgotias greater noida" },
  { id: "c-jiit", shortName: "JIIT Noida", fullName: "Jaypee Institute of Information Technology, Noida", city: "Noida", lat: 28.6304, lng: 77.3721, keywords: "jiit jaypee noida" },
  { id: "c-mait", shortName: "MAIT Delhi (GGSIPU)", fullName: "Maharaja Agrasen Institute of Technology, Rohini, Delhi", city: "New Delhi", lat: 28.7197, lng: 77.0661, keywords: "mait maharaja agrasen ipu ggsipu rohini" },
  { id: "c-msit", shortName: "MSIT Delhi (GGSIPU)", fullName: "Maharaja Surajmal Institute of Technology, Janakpuri, Delhi", city: "New Delhi", lat: 28.6209, lng: 77.0928, keywords: "msit surajmal ipu ggsipu janakpuri" },
  { id: "c-usict", shortName: "USICT (GGSIPU Main Campus)", fullName: "Guru Gobind Singh Indraprastha University, Dwarka, Delhi", city: "New Delhi", lat: 28.5951, lng: 77.0189, keywords: "usict ggsipu ipu dwarka" },
  { id: "c-bvcoe", shortName: "BVCOE New Delhi", fullName: "Bharati Vidyapeeth's College of Engineering, Paschim Vihar", city: "New Delhi", lat: 28.6757, lng: 77.1130, keywords: "bvcoe bvp ipu delhi" },
  { id: "c-bpit", shortName: "BPIT Delhi", fullName: "Bhagwan Parshuram Institute of Technology, Rohini, Delhi", city: "New Delhi", lat: 28.7367, lng: 77.1128, keywords: "bpit rohini ipu delhi" },
  { id: "c-jss", shortName: "JSS Academy of Technical Education", fullName: "JSSATE, Sector 62, Noida", city: "Noida", lat: 28.6141, lng: 77.3587, keywords: "jss jssate noida aktu" },
  { id: "c-akgec", shortName: "AKGEC Ghaziabad", fullName: "Ajay Kumar Garg Engineering College, Ghaziabad", city: "Ghaziabad", lat: 28.6757, lng: 77.5020, keywords: "akgec ghaziabad aktu" },
  { id: "c-kiet", shortName: "KIET Group of Institutions", fullName: "KIET, Muradnagar, Ghaziabad", city: "Ghaziabad", lat: 28.7524, lng: 77.4988, keywords: "kiet ghaziabad aktu" },
  { id: "c-abes", shortName: "ABES Engineering College", fullName: "ABES EC, Ghaziabad", city: "Ghaziabad", lat: 28.6341, lng: 77.4455, keywords: "abes ghaziabad aktu" },
  { id: "c-gla", shortName: "GLA University", fullName: "GLA University, Mathura", city: "Mathura", lat: 27.6057, lng: 77.5933, keywords: "gla mathura" },
  { id: "c-chitkara", shortName: "Chitkara University", fullName: "Chitkara University, Rajpura, Punjab", city: "Chandigarh", lat: 30.5161, lng: 76.6598, keywords: "chitkara punjab chandigarh" },
  { id: "c-upes", shortName: "UPES Dehradun", fullName: "University of Petroleum & Energy Studies, Dehradun", city: "Dehradun", lat: 30.4159, lng: 77.9668, keywords: "upes dehradun" },
  { id: "c-graphic", shortName: "Graphic Era University", fullName: "Graphic Era Deemed to be University, Dehradun", city: "Dehradun", lat: 30.2683, lng: 77.9949, keywords: "graphic era dehradun geu" },
  { id: "c-nitt", shortName: "NIT Trichy", fullName: "National Institute of Technology, Tiruchirappalli", city: "Trichy", lat: 10.7589, lng: 78.8132, keywords: "nitt nit trichy tiruchirappalli" },
  { id: "c-nitk", shortName: "NIT Surathkal (NITK)", fullName: "National Institute of Technology Karnataka, Surathkal", city: "Mangalore", lat: 13.0108, lng: 74.7943, keywords: "nitk nit surathkal karnataka" },
  { id: "c-nitw", shortName: "NIT Warangal", fullName: "National Institute of Technology, Warangal", city: "Warangal", lat: 17.9835, lng: 79.5308, keywords: "nitw nit warangal" },
  { id: "c-mnit", shortName: "MNIT Jaipur", fullName: "Malaviya National Institute of Technology, Jaipur", city: "Jaipur", lat: 26.8639, lng: 75.8108, keywords: "mnit nit jaipur" },
  { id: "c-mnnit", shortName: "MNNIT Allahabad", fullName: "Motilal Nehru National Institute of Technology, Prayagraj", city: "Prayagraj", lat: 25.4920, lng: 81.8639, keywords: "mnnit nit allahabad prayagraj" },
  { id: "c-iiith", shortName: "IIIT Hyderabad", fullName: "International Institute of Information Technology, Hyderabad", city: "Hyderabad", lat: 17.4455, lng: 78.3489, keywords: "iiith iiit hyderabad" },
  { id: "c-iiita", shortName: "IIIT Allahabad", fullName: "Indian Institute of Information Technology, Allahabad", city: "Prayagraj", lat: 25.4294, lng: 81.7702, keywords: "iiita iiit allahabad prayagraj" },
  { id: "c-iiitb", shortName: "IIIT Bangalore", fullName: "International Institute of Information Technology, Bangalore", city: "Bengaluru", lat: 12.8448, lng: 77.6632, keywords: "iiitb iiit bangalore bengaluru" },
  { id: "c-rvce", shortName: "RV College of Engineering (RVCE)", fullName: "RVCE, Mysuru Road, Bengaluru", city: "Bengaluru", lat: 12.9237, lng: 77.4987, keywords: "rvce bangalore bengaluru" },
  { id: "c-bmsce", shortName: "BMS College of Engineering", fullName: "BMSCE, Basavanagudi, Bengaluru", city: "Bengaluru", lat: 12.9410, lng: 77.5655, keywords: "bmsce bms bangalore bengaluru" },
  { id: "c-pes", shortName: "PES University", fullName: "PES University, Outer Ring Road, Bengaluru", city: "Bengaluru", lat: 12.9345, lng: 77.5345, keywords: "pes pesit bangalore bengaluru" },
  { id: "c-coep", shortName: "COEP Technological University", fullName: "COEP, Shivajinagar, Pune", city: "Pune", lat: 18.5293, lng: 73.8565, keywords: "coep pune" },
  { id: "c-pict", shortName: "PICT Pune", fullName: "Pune Institute of Computer Technology, Dhankawadi, Pune", city: "Pune", lat: 18.4575, lng: 73.8508, keywords: "pict pune" },
  { id: "c-vjti", shortName: "VJTI Mumbai", fullName: "Veermata Jijabai Technological Institute, Matunga, Mumbai", city: "Mumbai", lat: 19.0222, lng: 72.8561, keywords: "vjti mumbai" },
  { id: "c-spit", shortName: "SPIT Mumbai", fullName: "Sardar Patel Institute of Technology, Andheri, Mumbai", city: "Mumbai", lat: 19.1232, lng: 72.8361, keywords: "spit mumbai" },
  { id: "c-jadavpur", shortName: "Jadavpur University", fullName: "Jadavpur University, Kolkata", city: "Kolkata", lat: 22.4989, lng: 88.3714, keywords: "ju jadavpur kolkata" },
  { id: "c-iem", shortName: "IEM Kolkata", fullName: "Institute of Engineering & Management, Salt Lake, Kolkata", city: "Kolkata", lat: 22.5735, lng: 88.4331, keywords: "iem kolkata" },
  { id: "c-anna", shortName: "Anna University (CEG)", fullName: "College of Engineering Guindy, Anna University, Chennai", city: "Chennai", lat: 13.0108, lng: 80.2354, keywords: "anna university ceg chennai" },
  { id: "c-mit-usa", shortName: "MIT (Massachusetts)", fullName: "Massachusetts Institute of Technology, Cambridge, USA", city: "Cambridge", lat: 42.3601, lng: -71.0942, keywords: "mit massachusetts cambridge usa" },
  { id: "c-stanford", shortName: "Stanford University", fullName: "Stanford University, California, USA", city: "Stanford", lat: 37.4275, lng: -122.1697, keywords: "stanford california usa" },
];

export default function LocationSearch({
  onSelect,
  onTextChange,
  defaultValue = "",
  placeholder = "Search your College/University...",
  className = "",
}: LocationSearchProps) {
  const [query, setQuery] = useState(defaultValue);
  const [remoteResults, setRemoteResults] = useState<any[]>([]);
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

  // Instant 0ms local fuzzy/prefix matches
  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_COLLEGES.slice(0, 6);
    const words = q.split(/\s+/).filter(Boolean);
    return POPULAR_COLLEGES.filter((c) => {
      const hay = `${c.shortName} ${c.fullName} ${c.city} ${c.keywords}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    }).slice(0, 6);
  }, [query]);

  // Fast background Nominatim lookup only when user types 3+ chars and local list has room
  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const q = query.trim();
    if (q.length < 3 || localMatches.length >= 4) {
      setRemoteResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const searchTerm = /college|univ|inst|iit|nit|iiit/i.test(q) ? q : `${q} college university`;
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&limit=4`,
          { signal: controller.signal }
        );
        const data = await response.json();
        if (Array.isArray(data)) {
          const seen = new Set(localMatches.map((m) => m.shortName.toLowerCase()));
          setRemoteResults(
            data.filter((d) => {
              const name = String(d.display_name || "").split(",")[0].toLowerCase();
              return name && !seen.has(name);
            })
          );
        }
      } catch {
        // Silently ignore abort/network errors
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, localMatches]);

  const handleSelectLocal = (college: CollegeEntry) => {
    skipNextFetchRef.current = true;
    setQuery(college.shortName);
    setShowDropdown(false);
    onTextChange?.(college.shortName);
    onSelect({
      name: college.shortName,
      lat: college.lat,
      lng: college.lng,
    });
  };

  const handleSelectRemote = (place: any) => {
    const shortName = String(place.display_name || "").split(",")[0].trim();
    skipNextFetchRef.current = true;
    setQuery(shortName);
    setShowDropdown(false);
    onTextChange?.(shortName);
    onSelect({
      name: place.display_name,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
    });
  };

  const handleUseCustom = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    skipNextFetchRef.current = true;
    setShowDropdown(false);
    onTextChange?.(trimmed);
    onSelect({
      name: trimmed,
      lat: 28.6139,
      lng: 77.209,
    });
  };

  const hasExactLocalMatch = localMatches.some(
    (m) => m.shortName.toLowerCase() === query.trim().toLowerCase()
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Input
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setShowDropdown(true);
            onTextChange?.(val);
          }}
          onFocus={() => setShowDropdown(true)}
          className={`pl-9 bg-background dark:bg-black/30 border-border dark:border-white/15 text-foreground placeholder:text-muted-foreground ${className}`}
        />
        {loading && (
          <div className="absolute right-3 top-3">
            <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
          </div>
        )}
      </div>

      {showDropdown && (localMatches.length > 0 || remoteResults.length > 0 || query.trim().length > 1) && (
        <Card className="absolute z-50 w-full mt-2 bg-card border border-border shadow-xl max-h-64 overflow-y-auto">
          {localMatches.map((college) => (
            <div
              key={college.id}
              onClick={() => handleSelectLocal(college)}
              className="p-2.5 hover:bg-muted/70 cursor-pointer flex items-start gap-2.5 transition-colors border-b border-border/60 last:border-0"
            >
              <GraduationCap className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {college.shortName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {college.fullName}
                </p>
              </div>
            </div>
          ))}

          {remoteResults.map((place) => (
            <div
              key={place.place_id}
              onClick={() => handleSelectRemote(place)}
              className="p-2.5 hover:bg-muted/70 cursor-pointer flex items-start gap-2.5 transition-colors border-b border-border/60 last:border-0"
            >
              <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {String(place.display_name || "").split(",")[0]}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {place.display_name}
                </p>
              </div>
            </div>
          ))}

          {query.trim().length > 1 && !hasExactLocalMatch && (
            <div
              onClick={handleUseCustom}
              className="p-2.5 hover:bg-primary/10 cursor-pointer flex items-center gap-2 text-xs font-semibold text-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              Use "{query.trim()}"
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
