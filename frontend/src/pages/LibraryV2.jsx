import React, { useEffect, useMemo, useRef, useState } from "react";
import FilterSidebar from "../components/FilterSidebar";
import SearchBar from "../components/SearchBar";
import "../styles/LibraryV2.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5002";

export default function LibraryV2() {
  const [apples, setApples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");   // 'table' | 'pictures'
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    acno: "", accession: "", country: "", province: "", city: "", pedigree: ""
  });
  
  // Autocomplete state
  const [showSuggest, setShowSuggest] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchBoxRef = useRef(null);
  const inputRef = useRef(null);
  
  // Decide suggestion mode based on query: Accession when it looks like "mal..."
  const isAccessionMode = useMemo(() => /^mal/i.test(query.trim()), [query]);
  const suggestionKey = isAccessionMode ? "ACCESSION" : "CULTIVAR_NAME";
  
  // Generate suggestions from local data
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    
    // Build unique list from the chosen key only
    const vals = (apples || [])
      .map(a => {
        const val = isAccessionMode ? a.ACCESSION : a.CULTIVAR_NAME;
        return val ? String(val) : "";
      })
      .filter(Boolean);
      
    const seen = new Set();
    const filtered = [];
    for (const v of vals) {
      const lower = v.toLowerCase();
      if (lower.startsWith(q) && !seen.has(lower)) {
        seen.add(lower);
        filtered.push(v);
        if (filtered.length >= 10) break;
      }
    }
    return filtered;
  }, [apples, query, isAccessionMode]);

  // Helper to render a cell with truncation + tooltip
  const renderCell = (value) => {
    const text = value === null || value === undefined ? "" : String(value);
    return (
      <td
        className="av-td"
        data-full-text={text}  // used by CSS ::after
        title={text}           // native tooltip fallback
      >
        {text}
      </td>
    );
  };

  // Function to fetch data
  const fetchData = async (searchTerm = "") => {
    try {
      setLoading(true);
      const url = searchTerm ? `${API_BASE}/api/varieties?search=${encodeURIComponent(searchTerm)}` : `${API_BASE}/api/varieties`;
      console.log("🔍 Fetching data from:", url);
      const res = await fetch(url);
      console.log("📡 Response status:", res.status, res.statusText);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      console.log("📦 Data received:", Array.isArray(data) ? data.length : "Not an array", "items");
      const normalized = Array.isArray(data) ? data : (Array.isArray(data.data) ? data.data : []);
      console.log("✅ Setting apples state:", normalized.length, "records");
      setApples(normalized);
    } catch (e) {
      console.error("❌ Failed to load varieties:", e);
      setApples([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Update showSuggest based on query
  useEffect(() => {
    setShowSuggest(Boolean(query.trim() && suggestions.length > 0));
  }, [query, suggestions]);

  // Close dropdown on outside click
  useEffect(() => {
    const onDoc = (e) => {
      if (!e.target.closest('.av-searchbox')) { 
        setShowSuggest(false); 
        setActiveIndex(-1); 
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  
  // Run search and update data
  const runSearch = async (term) => {
    await fetchData(term);
    setShowSuggest(false);
  };

  // Handle picking a suggestion
  const handlePick = (value) => {
    setQuery(value);
    setShowSuggest(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    runSearch(value);
  };

  // Input change handler
  const onInputChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    setActiveIndex(-1);
  };
  
  // Keyboard handlers for autocomplete
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { 
      setShowSuggest(false); 
      setActiveIndex(-1); 
      return; 
    }
    if (!showSuggest || !suggestions.length) {
      if (e.key === 'Enter') {
        runSearch(query);
      }
      return;
    }
    
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(i => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handlePick(suggestions[activeIndex]);
      } else {
        runSearch(query);
      }
    }
  };

  const filtered = useMemo(() => {
    if (!apples || apples.length === 0) {
      return [];
    }
    
    const q = query.trim().toLowerCase();
    return apples.filter((row) => {
      // Search query filter
      const byQuery = !q ? true :
        (row?.CULTIVAR_NAME || "").toLowerCase().includes(q) ||
        (row?.ACCESSION || "").toLowerCase().includes(q) ||
        String(row?.ACNO || "").toLowerCase().includes(q);

      // Filter dropdowns - only filter if a value is selected (empty string means "All")
      const match =
        (!filters.acno || filters.acno === "" || String(row?.ACNO || "") === String(filters.acno)) &&
        (!filters.accession || filters.accession === "" || (row?.ACCESSION || "") === filters.accession) &&
        (!filters.country || filters.country === "" || (row?.E_ORIGIN_COUNTRY || "") === filters.country) &&
        (!filters.province || filters.province === "" || (row?.E_ORIGIN_PROVINCE || "") === filters.province) &&
        (!filters.city || filters.city === "" || (row?.E_ORIGIN_CITY || "") === filters.city) &&
        (!filters.pedigree || filters.pedigree === "" || (row?.E_PEDIGREE || "") === filters.pedigree);

      return byQuery && match;
    });
  }, [apples, query, filters]);

  return (
    <div className="libv2-page">
      <aside className="libv2-sidebar">
        <FilterSidebar
          data={apples}
          value={filters}
          onChange={setFilters}
          onReset={() => setFilters({ acno:"", accession:"", country:"", province:"", city:"", pedigree:"" })}
        />
      </aside>

      <main className="libv2-main">
        <div className="libv2-search-section">
          <div className="libv2-searchRow">
            <div ref={searchBoxRef} className="av-searchbox av-autocomplete" style={{ position: "relative", width: "100%" }}>
              <SearchBar
                value={query}
                onChange={onInputChange}
                onSearch={() => {
                  setShowSuggest(false); 
                  setActiveIndex(-1);
                  runSearch(query);
                }}
                onImageSearch={() => alert("Image search coming soon")}
                onKeyDown={onKeyDown}
                inputRef={inputRef}
                autoComplete="off"
              />
              
              {/* Single clean dropdown showing only one column */}
              {showSuggest && suggestions.length > 0 && (
                <div
                  className="av-suggest"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    maxHeight: "320px",
                    overflowY: "auto",
                    background: "white",
                    border: "1px solid rgba(0,0,0,0.08)",
                    borderRadius: "8px",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.08)"
                  }}
                  role="listbox"
                  aria-label={isAccessionMode ? "Accession suggestions" : "Cultivar suggestions"}
                >
                  {suggestions.map((s, i) => (
                    <div
                      key={s}
                      role="option"
                      aria-selected={i === activeIndex}
                      className={"av-suggest-item" + (i === activeIndex ? " active" : "")}
                      onMouseDown={(e) => { e.preventDefault(); handlePick(s); }}
                      onMouseEnter={() => setActiveIndex(i)}
                      style={{
                        padding: "10px 12px",
                        cursor: "pointer",
                        background: i === activeIndex ? "rgba(0,0,0,0.05)" : "transparent",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="av-toolbar-row">
            <button className="btn-csv" onClick={() => exportCSV(filtered)}>CSV</button>

            <div className="av-toggle">
              <button
                type="button"
                className={`pill ${viewMode === 'table' ? 'pill-active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                Table
              </button>
              <button
                type="button"
                className={`pill ${viewMode === 'pictures' ? 'pill-active' : ''}`}
                onClick={() => setViewMode('pictures')}
              >
                Pictures
              </button>
            </div>
          </div>
        </div>

        <div className="libv2-content">
          {loading ? <div className="libv2-skeleton">Loading varieties…</div>
                   : viewMode === 'table' ? (
                     <div className="av-table-card">
                       <table className="av-table">
                         <thead>
                           <tr>
                             <th>ACNO</th>
                             <th>ACCESSION</th>
                             <th>CULTIVAR NAME</th>
                             <th>E ORIGIN COUNTRY</th>
                             <th>E ORIGIN PROVINCE</th>
                             <th>E ORIGIN CITY</th>
                             <th>E PEDIGREE</th>
                             <th>E GENUS</th>
                             <th>E SPECIES</th>
                           </tr>
                         </thead>
                         <tbody>
                           {(filtered && filtered.length > 0) ? filtered.map((a, i) => (
                             <tr key={a._id || a.id || i}>
                               {renderCell(a.ACNO ?? a.acno ?? '')}
                               {renderCell(a.ACCESSION ?? a.accession ?? '')}
                               {renderCell(a.CULTIVAR_NAME ?? a.cultivar_name ?? a.name ?? '')}
                               {renderCell(a.E_ORIGIN_COUNTRY ?? a.origin_country ?? '')}
                               {renderCell(a.E_ORIGIN_PROVINCE ?? a.origin_province ?? '')}
                               {renderCell(a.E_ORIGIN_CITY ?? a.origin_city ?? '')}
                               {renderCell(a.E_PEDIGREE ?? a.pedigree ?? '')}
                               {renderCell(a.E_GENUS ?? a.genus ?? 'Malus')}
                               {renderCell(a.E_SPECIES ?? a.species ?? '')}
                             </tr>
                           )) : (
                             <tr>
                               <td className="av-empty" colSpan={9}>No results.</td>
                             </tr>
                           )}
                         </tbody>
                       </table>
                     </div>
                   ) : (
                     <div className="av-pictures-wrap">
                       {(filtered && filtered.length > 0) ? (
                         <div className="av-pictures-card">
                           <h3 className="av-result-title">Result ({filtered.length} {filtered.length === 1 ? 'record' : 'records'})</h3>
                           <div className="av-pictures-grid">
                             {filtered.map((a, i) => {
                               const title = a.CULTIVAR_NAME ?? a.cultivar_name ?? a.name ?? 'Unknown';
                               const acc = a.ACCESSION ?? a.accession ?? '';
                               const imgs = (a.images && Array.isArray(a.images)) ? a.images : [];
                               const first = imgs.length > 0 ? imgs[0] : null;
                               // Handle both /images/ and /data/ paths with proper API URL
                               const imageUrl = first ? 
                                 (first.startsWith('/images/') || first.startsWith('/data/') ? `${API_BASE}${first}` : first) : 
                                 null;
                               return (
                                 <div className="av-card" key={a._id || a.id || i}>
                                   <div className="av-card-img">
                                     {imageUrl ? (
                                       <img src={imageUrl} alt={title} loading="lazy" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                                     ) : null}
                                     <div className="av-noimg" style={{ display: imageUrl ? 'none' : 'flex' }}>No Image</div>
                                   </div>
                                   <div className="av-card-meta">
                                     <div className="av-card-title">{title}</div>
                                     <div className="av-card-sub">Accession: {acc || 'N/A'}</div>
                                   </div>
                                 </div>
                               );
                             })}
                           </div>
                         </div>
                       ) : (
                         <div className="av-nopics">No pictures to show.</div>
                       )}
                     </div>
                   )}
        </div>
      </main>
    </div>
  );
}

async function exportCSV(rows) {
  if (!rows?.length) return alert("No rows to export.");
  const { utils, writeFile } = await import("xlsx");
  const sheet = utils.json_to_sheet(rows);
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet, "Varieties");
  writeFile(book, "appleverse_varieties.csv");
}
