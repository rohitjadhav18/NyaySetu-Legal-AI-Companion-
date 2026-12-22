import { LawyerAvatar } from '@/components/LawyerAvatar';
import { AppLayout } from '@/components/AppLayout';
import { useState, useEffect, useCallback, useRef } from "react";
import api, { apiError } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LawyerModal } from "@/components/LawyerModal";
import { 
  Search, MapPin, Star, IndianRupee, Briefcase, ShieldCheck, ArrowRight, User 
} from "lucide-react";

export function FindLawyer() {
  const [lawyers, setLawyers] = useState([]);
  const requestRef = useRef(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLawyer, setSelectedLawyer] = useState(null);

  const fetchLawyers = useCallback(async () => {
    const requestId = ++requestRef.current;
    setIsLoading(true);
    setError('');
    setNotice('');
    try {
      /**
       * 🟢 REAL-WORLD LOGIC:
       * If a city is typed, we call the Google Places bridge route.
       * If search is empty, we show your "Verified" local database lawyers.
       */
      const endpoint = city.trim().length > 2
        ? `/lawyers/near-me?city=${encodeURIComponent(city.trim())}`
        : `/lawyers?specialty=${encodeURIComponent(specialty === "All" ? "" : specialty)}`;

      const res = await api.get(endpoint);
      if (requestId !== requestRef.current) return;
      
      // If using Google data, we filter by specialty on the frontend since 
      // Google doesn't always provide specific tags like "Criminal"
      let filteredData = Array.isArray(res.data) ? res.data : res.data.lawyers;
      setNotice(res.data.notice || '');
      if (city.trim().length > 2 && specialty !== "All") {
        filteredData = filteredData.filter(l => 
          l.name.toLowerCase().includes(specialty.toLowerCase()) || 
          l.about.toLowerCase().includes(specialty.toLowerCase())
        );
      }

      setLawyers(filteredData);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setLawyers([]);
      setError(apiError(err, "Unable to load lawyers."));
    } finally {
      if (requestId === requestRef.current) setIsLoading(false);
    }
  }, [city, specialty]);

  // Debounce search to save API credits (waits for user to stop typing)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchLawyers();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchLawyers]);

  return (
    <AppLayout pageTitle="Specialist Lawyer Directory">
        <main className="flex-1 p-6">
          
          {/* SEARCH BAR & SPECIALTY TABS */}
          <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-neutral-100">
            <div className="relative w-full max-w-md">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-primary" />
              <Input 
                placeholder="Where is your legal case? (e.g. Mumbai)" 
                className="pl-10 h-11 border-none bg-neutral-50 focus-visible:ring-1"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-1 w-full md:w-auto">
              {["All", "Criminal", "Civil", "Family", "Corporate"].map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSpecialty(spec)}
                  className={`rounded-full px-5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                    specialty === spec 
                    ? "bg-neutral-900 text-white shadow-lg" 
                    : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {notice && <p role="status" className="mb-4 text-sm text-neutral-800">{notice}</p>}
          {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
          {/* LAWYER GRID */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {isLoading ? (
              // Skeleton Loading State
              [1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-neutral-100 animate-pulse rounded-xl" />
              ))
            ) : lawyers.length > 0 ? (
              lawyers.map((lawyer) => (
                <div key={lawyer._id} className="group bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    <LawyerAvatar key={lawyer._id} lawyer={lawyer} className="h-24 w-24 shrink-0 border-4 border-white text-2xl" />
                    <div className="absolute right-0 bottom-0 bg-neutral-600 p-1.5 rounded-full border-2 border-white shadow-sm">
                      <ShieldCheck className="h-3 w-3 text-white" />
                    </div>
                  </div>

                  <h3 className="font-bold text-xl text-neutral-800 line-clamp-1">{lawyer.name}</h3>
                  <p className="text-primary text-[11px] font-bold uppercase tracking-widest mb-4">
                    {lawyer.specialty || "Legal"} Specialist
                  </p>
                  
                  <div className="w-full flex justify-around py-3 bg-neutral-50 rounded-xl mb-6">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Consultation</span>
                      <span className="font-bold text-neutral-700 text-sm">
                        {typeof lawyer.fees === 'number' ? `₹${lawyer.fees}` : lawyer.fees}
                      </span>
                    </div>
                    <div className="flex flex-col border-x border-neutral-200 px-4">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Rating</span>
                      <span className="font-bold text-neutral-500 text-sm flex items-center gap-1">
                        <Star className="h-3 w-3 fill-neutral-500" /> {lawyer.rating}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Experience</span>
                      <span className="font-bold text-neutral-700 text-sm">
                        {typeof lawyer.experience === 'number' ? `${lawyer.experience}y+` : 'Contact office'}
                      </span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => setSelectedLawyer(lawyer)}
                    className="w-full rounded-xl py-6 font-bold bg-neutral-900 hover:bg-neutral-900 transition-all flex gap-2"
                  >
                    View Details <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-white rounded-xl border-2 border-dashed">
                <Search className="h-10 w-10 mx-auto mb-4 text-neutral-200" />
                <p className="text-lg font-bold text-neutral-500">No specialists found in "{city}"</p>
                <p className="text-sm text-neutral-500">Try searching for a major city like Mumbai or Delhi</p>
              </div>
            )}
          </div>
        </main>

      <LawyerModal 
        lawyer={selectedLawyer} 
        isOpen={!!selectedLawyer} 
        onClose={() => setSelectedLawyer(null)} 
      />
    </AppLayout>
  );
}