import React, { useState, useEffect } from "react";
import "./App.css";

const COVER_URL = (id, size = "M") =>
  `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`;

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // Load favorites from localStorage on app start
  useEffect(() => {
    const stored = localStorage.getItem("favorites");
    if (stored) setFavorites(JSON.parse(stored));
  }, []);

  // Save favorites whenever it changes
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const searchBooks = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(
          query
        )}&page=${page}`
      );
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();
      setBooks((data.docs || []).slice(0, 20)); // show 20 results per page
    } catch (err) {
      console.error(err);
      setError("Failed to fetch results. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger search when page changes
  useEffect(() => {
    if (query) searchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const toggleFavorite = (book) => {
    const exists = favorites.find((f) => f.key === book.key);
    if (exists) {
      setFavorites(favorites.filter((f) => f.key !== book.key));
    } else {
      setFavorites([...favorites, book]);
    }
  };

  const isFavorite = (book) => favorites.some((f) => f.key === book.key);

  return (
    <div className="app">
      <header className="header">
        <h1>📚 Book Finder</h1>
        <p className="subtitle">Search books by title (Open Library)</p>
      </header>

      <form className="search" onSubmit={searchBooks}>
        <input
          type="text"
          placeholder="Enter book title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {/* Pagination controls */}
      {books.length > 0 && (
        <div className="pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ⬅ Prev
          </button>
          <span>Page {page}</span>
          <button onClick={() => setPage((p) => p + 1)}>Next ➡</button>
        </div>
      )}

      <main>
        {books.length === 0 && !loading && (
          <div className="hint">Try searching for a title above.</div>
        )}

        <div className="grid">
          {books.map((b, idx) => (
            <article key={b.key || idx} className="card">
              <div className="cover">
                {b.cover_i ? (
                  <img src={COVER_URL(b.cover_i)} alt={b.title} />
                ) : (
                  <div className="no-cover">No Cover</div>
                )}
              </div>

              <div className="meta">
                <h2 className="title">{b.title}</h2>
                <p className="author">
                  {b.author_name ? b.author_name.join(", ") : "Unknown author"}
                </p>
                <p className="details">
                  First published: {b.first_publish_year ?? "N/A"}
                </p>

                <div className="actions">
                  <a
                    href={`https://openlibrary.org${b.key}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                  >
                    View
                  </a>
                  <button
                    className={`fav-btn ${isFavorite(b) ? "active" : ""}`}
                    onClick={() => toggleFavorite(b)}
                  >
                    {isFavorite(b) ? "★" : "☆"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Favorites section */}
      {favorites.length > 0 && (
        <section className="favorites">
          <h2>⭐ Favorites</h2>
          <div className="fav-list">
            {favorites.map((b, idx) => (
              <div key={idx} className="fav-item">
                <span>{b.title}</span>
                <button onClick={() => toggleFavorite(b)}>Remove</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="footer">
        <small>Built with Open Library API • Demo app</small>
      </footer>
    </div>
  );
}
