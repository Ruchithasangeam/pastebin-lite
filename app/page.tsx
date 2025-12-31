"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreatePaste() {
    setError("");
    setResultUrl("");

    if (!content.trim()) {
      setError("Content cannot be empty");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          ttl_seconds: ttl ? Number(ttl) : undefined,
          max_views: maxViews ? Number(maxViews) : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create paste");
      }

      const data = await res.json();
      setResultUrl(data.url);

      // reset form
      setContent("");
      setTtl("");
      setMaxViews("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Secure Paste Sharing</h1>
        <p>Share text securely with expiration and view limits</p>
      </header>

      <section className="card">
        <textarea
          className="textarea"
          placeholder="Paste your content here..."
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="options">
          <input
            type="number"
            placeholder="TTL (seconds)"
            value={ttl}
            onChange={(e) => setTtl(e.target.value)}
          />
          <input
            type="number"
            placeholder="Max Views"
            value={maxViews}
            onChange={(e) => setMaxViews(e.target.value)}
          />
        </div>

        <button className="btn" onClick={handleCreatePaste} disabled={loading}>
          {loading ? "Creating..." : "Create Paste"}
        </button>

        {error && <p className="error">{error}</p>}

        {resultUrl && (
          <div className="result">
            <p>Paste created successfully 🎉</p>
            <a href={resultUrl} target="_blank">
              {resultUrl}
            </a>
          </div>
        )}
      </section>

      <footer className="footer">
        <p>Built with Next.js • Secure • Fast</p>
      </footer>
    </main>
  );
}
