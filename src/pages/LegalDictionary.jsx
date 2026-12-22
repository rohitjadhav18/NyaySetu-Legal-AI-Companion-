import { AppLayout } from '@/components/AppLayout';
import { useState, useEffect, useRef } from "react";
import api, { apiError } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Scale, 
  Book, 
  ChevronLeft, 
  ChevronRight, 
  Gavel, 
  Sparkles,
  AlertCircle
} from "lucide-react";

export function LegalDictionary() {
  const [expanded, setExpanded] = useState({});
  const [terms, setTerms] = useState([]);
  const [error, setError] = useState('');
  const requestRef = useRef(0);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchType, setSearchType] = useState("terms"); // "terms" or "cases"

  // 1. Unified fetch function with improved mapping
  const fetchResults = async (page = 1, query = "", type = "terms") => {
    const requestId = ++requestRef.current;
    setIsLoading(true);
    setError('');
    try {
      let url;
      if (query.trim().length >= 2) {
        // Correct routes based on your backend
        url = type === "terms" 
          ? `/legal/search?q=${encodeURIComponent(query.trim())}` 
          : `/kanoon/search?q=${encodeURIComponent(query.trim())}`;
      } else if (type === 'cases') {
        setTerms([]);
        setTotalPages(1);
        return;
      } else if (!query) {
        // Default pagination for Terms only
        url = `/legal/dictionary?page=${page}&limit=9`;
      } else {
        setTerms([]);
        return;
      }
      
      const res = await api.get(url);
      if (requestId !== requestRef.current) return;
      
      // Standardize data: both routes now return { terms: [...] }
      const data = res.data.terms || res.data.docs || [];
      setTerms(data);
      setExpanded({});
      setTotalPages(res.data.totalPages || 1);
      
      if (!query) setCurrentPage(res.data.currentPage || 1);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError(apiError(err, "Search failed. Please try again."));
      setTerms([]);
    } finally {
      if (requestId === requestRef.current) setIsLoading(false);
    }
  };

  // 2. DEBOUNCE: Prevents calling Kanoon API for every single letter
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchResults(currentPage, search, searchType);
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(delayDebounceFn);
  }, [search, currentPage, searchType]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1); 
  };

  return (
    <AppLayout pageTitle="Legal Dictionary & Case Finder">
        <main className="flex-1 p-6 flex flex-col">
          
          {/* SEARCH & TOGGLE SECTION */}
          <div className="flex flex-col md:flex-row gap-4 mb-8 items-start md:items-center justify-between">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchType === "terms" ? "Search IPC Sections (e.g. 302)..." : "Search Court Cases (e.g. Janhit Abhiyan)..."}
                className="pl-10 h-11 bg-white shadow-sm"
                value={search}
                onChange={handleSearchChange}
              />
            </div>

            <Tabs value={searchType} onValueChange={setSearchType} className="w-full md:w-auto">
              <TabsList className="grid w-full grid-cols-2 bg-white border">
                <TabsTrigger value="terms" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Book className="h-4 w-4" /> Terms
                </TabsTrigger>
                <TabsTrigger value="cases" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Gavel className="h-4 w-4" /> Cases
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
          {/* CONTENT GRID */}
          <div className="flex-1">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground animate-pulse">
                <Scale className="h-12 w-12 mb-4 text-primary opacity-40" />
                <p className="italic text-lg font-medium">Querying Legal Databases...</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {terms.length > 0 ? (
                  terms.map((item) => (
                    <div key={item._id || item.tid} className="group p-6 border rounded-xl shadow-sm bg-white hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${searchType === "terms" ? "bg-neutral-50 text-neutral-600" : "bg-neutral-50 text-neutral-600"}`}>
                            {searchType === "terms" ? <Scale className="h-5 w-5" /> : <Gavel className="h-5 w-5" />}
                          </div>
                          <h3 className={`font-semibold text-lg leading-snug ${expanded[item._id || item.tid || item.term] ? "" : "line-clamp-2"}`}>
                            {item.term || item.title}
                          </h3>
                        </div>
                        {/* Identify AI-generated results */}
                        {!item._id && searchType === "terms" && (
                          <Sparkles className="h-4 w-4 text-neutral-500" title="AI Enhanced Result" />
                        )}
                      </div>
                      
                      <p title={item.context || item.courtname} className={`text-xs font-medium text-muted-foreground mb-4 ${expanded[item._id || item.tid || item.term] ? "" : "line-clamp-2"}`}>
                        {item.context || item.courtname || "Legal Reference"}
                      </p>
                      
                      <p className={`text-sm leading-relaxed text-neutral-600 flex-1 ${expanded[item._id || item.tid || item.term] ? "" : "line-clamp-4"}`}>
                        {item.definition || item.headline || "Legal case summary. Click to view full document from Kanoon."}
                      </p>

                      {searchType === 'terms' && ((item.definition || '').length > 160 || (item.context || '').length > 90 || (item.term || '').length > 60) && (
                        <button type="button" className="mt-4 w-fit text-sm font-semibold underline underline-offset-4 hover:text-neutral-600"
                          aria-expanded={!!expanded[item._id || item.tid || item.term]}
                          onClick={() => setExpanded((previous) => ({ ...previous, [item._id || item.tid || item.term]: !previous[item._id || item.tid || item.term] }))}>
                          {expanded[item._id || item.tid || item.term] ? 'Show less' : 'Read more'}
                        </button>
                      )}
                      {searchType === "cases" && (
                        <a href={`https://indiankanoon.org/doc/${item._id}/`} target="_blank" rel="noopener noreferrer" className="text-primary text-xs font-bold mt-4">Read Full Judgment</a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-neutral-50">
                    <AlertCircle className="h-10 w-10 text-neutral-500 mb-3" />
                    <p className="text-neutral-500 font-medium">No matches found in the <b>{searchType}</b> tab.</p>
                    {search && (
                      <Button 
                        variant="ghost" 
                        className="mt-2 text-primary font-bold"
                        onClick={() => setSearchType(searchType === "terms" ? "cases" : "terms")}
                      >
                        Try searching in "{searchType === "terms" ? "Cases" : "Terms"}" instead?
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PAGINATION */}
          {!search && searchType === "terms" && !isLoading && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4 py-6 border-t border-neutral-100">
              <Button 
                variant="outline" 
                className="rounded-xl px-6"
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                <ChevronLeft className="h-4 w-4 mr-2" /> Previous
              </Button>
              <div className="text-sm font-bold text-neutral-500">
                Page {currentPage} <span className="mx-1 text-neutral-500">/</span> {totalPages}
              </div>
              <Button 
                variant="outline" 
                className="rounded-xl px-6"
                disabled={currentPage === totalPages} 
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          )}
        </main>
    </AppLayout>
  );
}