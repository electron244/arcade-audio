import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories } from "../data/catalog";
import { useLibrary } from "../context/LibraryContext";
import { loadSource, searchFullSongs, searchPreviews } from "../services/onlineMusic";
import { useAsync } from "../utils/useAsync";
import SongList from "../components/SongList";
import "./Search.css";

const normalize = (text) => text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");

export default function Search() {
  const { everything } = useLibrary();
  const [params, setParams] = useSearchParams();
  const category = categories.find((c) => c.id === params.get("genre"));
  const search = params.get("q") ?? "";
  const [query, setQuery] = useState(search);
  const text = query.trim();

  // Wait for a pause in typing before going online, and keep the search in the
  // address bar so reload and Back work.
  useEffect(() => {
    if (text === search) return;
    const timer = setTimeout(() => setParams(text ? { q: text } : {}, { replace: true }), 350);
    return () => clearTimeout(timer);
  }, [text, search, setParams]);

  const mine = useMemo(() => {
    const words = normalize(text).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return everything.filter((s) => {
      const haystack = normalize(`${s.title} ${s.artist} ${s.album}`);
      return words.every((w) => haystack.includes(w));
    });
  }, [everything, text]);

  const onlineKey = search.length >= 2 ? search.toLowerCase() : null;
  const full = useAsync(onlineKey, () => searchFullSongs(search));
  const previews = useAsync(onlineKey, () => searchPreviews(search));
  const genre = useAsync(category?.id, () => loadSource(category.source));

  return (
    <div className="page search-page">
      <h1 className="visually-hidden">Search</h1>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">🔍</span>
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          placeholder="Artists or songs..."
          aria-label="Search for artists or songs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
            ✕
          </button>
        )}
      </div>

      {text ? (
        <>
          {mine.length > 0 && (
            <section className="search-section">
              <h2 className="section-title">In your library</h2>
              <SongList songs={mine} />
            </section>
          )}
          {onlineKey && (
            <>
              <section className="search-section">
                <h2 className="section-title">Full songs online</h2>
                <SongList songs={full.data} state={full} empty="No full songs found. Try a different search." />
              </section>
              <section className="search-section">
                <h2 className="section-title">30-second previews</h2>
                <SongList songs={previews.data} state={previews} empty="No previews found. Try a different search." />
              </section>
            </>
          )}
        </>
      ) : category ? (
        <section>
          <div className="search-genre-head">
            <button type="button" className="pixel-btn ghost" onClick={() => setParams({})}>
              ◀ All
            </button>
            <h2 className="section-title">{category.name}</h2>
          </div>
          <SongList songs={genre.data} state={genre} empty="Nothing here right now. Try another category." />
        </section>
      ) : (
        <>
          <h2 className="section-title">Browse all</h2>
          <div className="category-grid">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={"category-card" + (c.dark ? " dark" : "")}
                style={{ background: c.color }}
                onClick={() => setParams({ genre: c.id })}
              >
                <span>{c.name}</span>
                <span className="category-icon" aria-hidden="true">{c.icon}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
