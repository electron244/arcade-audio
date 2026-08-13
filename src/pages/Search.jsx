import { useMemo, useState } from "react";
import { categories, songs } from "../data/mockData";
import SongRow from "../components/SongRow";
import "./Search.css";

export default function Search() {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return songs.filter(
      (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="page search-page">
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Artists, songs, or podcasts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
      </div>

      {query.trim() ? (
        <>
          <h3 className="section-title">Results</h3>
          {results.length === 0 ? (
            <p className="empty-note">No matches found. Try a different search.</p>
          ) : (
            <div className="pixel-panel results-list">
              {results.map((s, i) => (
                <SongRow key={s.id} song={s} index={i + 1} />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <h3 className="section-title">Browse all</h3>
          <div className="category-grid">
            {categories.map((c) => (
              <button key={c.id} className="category-card" style={{ background: c.color }} onClick={() => setQuery(c.name)}>
                <span>{c.name}</span>
                <span className="category-icon">{c.icon}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
