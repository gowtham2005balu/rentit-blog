"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../utils/supabaseClient";
import "../index.css";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=80"
];

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState(["All Categories"]);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isViewAllMode, setIsViewAllMode] = useState(false);

  const blogSectionRef = useRef(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        let { data, error } = await supabase
          .from("blog_categories")
          .select("category_name")
          .eq("group_name", "RentIt (Rentals)");

        if (error && error.message.includes("relation")) {
          const res = await supabase
            .from("categories")
            .select("category_name")
            .eq("group_name", "RentIt (Rentals)");
          data = res.data;
          error = res.error;
        }

        if (error) throw error;

        if (data && data.length > 0) {
          const catNames = data.map(item => item.category_name);
          // deduplicate and add 'All Categories'
          setCategories(["All Categories", ...new Set(catNames)]);
        } else {
          setCategories(["All Categories", "Trending", "PGs", "Flatmates", "Apartments", "Commercials", "Localities", "Rental Tips", "Landlord Corner", "City Guides", "Legal & Docs"]);
        }
      } catch (err) {
        console.error("Failed to fetch categories:", err);
        setCategories(["All Categories", "Trending", "PGs", "Flatmates", "Apartments", "Commercials", "Localities", "Rental Tips", "Landlord Corner", "City Guides", "Legal & Docs"]);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchBlogs() {
      // Don't fetch if categories haven't loaded yet
      if (categories.length === 1 && categories[0] === "All Categories") {
        // Wait for categories to populate
        return;
      }
      setLoading(true);
      try {
        let query = supabase.from("blogs").select("*").order("created_at", { ascending: false });

        if (selectedCategory !== "All Categories") {
          query = query.ilike("category", `%${selectedCategory}%`);
        } else {
          // If "All Categories" is selected, filter by the RentIt categories fetched
          const rentitCats = categories.filter(c => c !== "All Categories");
          if (rentitCats.length > 0) {
            query = query.in("category", rentitCats);
          }
        }

        if (searchQuery.trim() !== "") {
          query = query.ilike("title", `%${searchQuery}%`);
        }

        const { data, error } = await query;
        if (error) throw error;

        setBlogs(data || []);
      } catch (error) {
        console.error("Error fetching filtered categories:", error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchBlogs();
  }, [selectedCategory, searchQuery, categories]);

  const handleCategoryChange = (categoryName) => {
    setSelectedCategory(categoryName);
    setIsViewAllMode(false);
  };

  const handleViewAllTrigger = () => {
    setIsViewAllMode(true);
  };

  const scrollToBlogs = (e) => {
    if (e) e.preventDefault();
    if (blogSectionRef.current) {
      blogSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getCardImage = (dbImage, cardIndex) => {
    if (dbImage && dbImage.trim() !== "" && !dbImage.startsWith("https://placeholder.com")) {
      return dbImage;
    }
    return FALLBACK_IMAGES[cardIndex % FALLBACK_IMAGES.length];
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  const calculateReadingTime = (text) => {
    if (!text) return "1";
    const wordsPerMinute = 200;
    const wordCount = text.trim().split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / wordsPerMinute);
    return readingTime.toString();
  };

  const heroBlog = blogs[0];
  const topStories = blogs.slice(1, 3);
  const latestArticles = blogs.slice(3, 7);
  const quickReads = blogs.slice(7, 12);

  return (
    <div className="rentit-home-layout">

      {/* --- SECTION 1: TOP NAVIGATION --- */}
      <nav className="rentit-navbar">
        <div className="rentit-logo" onClick={() => handleCategoryChange("All Categories")} style={{ cursor: 'pointer', fontWeight: "800" }}>
          <span style={{ color: "#1a252f" }}>RENT</span>
          <span style={{ color: "#E9A13B" }}>IT</span>
        </div>

        {/* <div className="rentit-links">
          <a href="#about" style={{ cursor: "pointer" }}>home</a>
          <a href="#careers" style={{ cursor: "pointer" }}>About Us</a>
          <a href="#help" style={{ cursor: "pointer" }}>Careers</a>
          <a onClick={scrollToBlogs} style={{ cursor: "pointer" }}>Help Center</a>
          <a className={selectedCategory === "All Categories" && !isViewAllMode ? "active" : ""} onClick={() => handleCategoryChange("All Categories")} style={{ cursor: "pointer" }}>blog</a>

          <a
            href="https://play.google.com/store/apps/details?id=com.zuntra.rentit&pcampaignid=web_share"
            target="_blank"
            rel="noopener noreferrer"
            style={{ cursor: "pointer", fontWeight: "600", color: "#E9A13B" }}
          >
            Download
          </a>
        </div> */}
        {/* 
        <div className="rentit-nav-buttons">
          <button className="post-btn">+ Post Your Property</button>
          <button className="find-btn">Find a Home</button>
        </div> */}
      </nav>

      <nav className="category-navbar">
        {categories.map((cat) => (
          <button
            key={cat}
            className={selectedCategory === cat ? "category-nav-item active" : "category-nav-item"}
            onClick={() => handleCategoryChange(cat)}
            type="button"
          >
            {cat}
          </button>
        ))}
      </nav>

      <section className="search-resource-header">
        <span className="search-tagline">SEARCH ALL RESOURCES</span>
        <h1>What are you looking for?</h1>
        <p>Search across {blogs.length}+ articles, guides, city reports, and platform updates.</p>

        <div className="search-bar-container">
          <input
            type="text"
            placeholder="e.g. renting in chennai"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="search-action-btn">Search</button>
        </div>

        <div className="quick-suggestions-row">
          <span className="trending-label">Trending:</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("Rental Tips")}>Security deposit guide</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("City Guides")}>Chennai rentals 2026</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("PG's")}>Student PG tips</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("Legal & Docs")}>Rental agreement clauses</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("Apartments")}>Budget apartments</span>
          <span style={{ cursor: "pointer" }} onClick={() => handleCategoryChange("City Guides")}>How to list property</span>
        </div>
      </section>

      {!isViewAllMode && heroBlog && (
        <section className="featured-hero-banner">
          <div className="hero-text-pane">
            <span className="badge-category-accent">{heroBlog.topic || "CITY GUIDE"}</span>
            <h2>{heroBlog.title}</h2>
            <p>{heroBlog.desc || "From hidden clauses to navigating modern rental micro-markets—a complete insider blueprint guide."}</p>
            <a href={`/blog/${heroBlog.slug || heroBlog.id}`} className="read-guide-btn">Read the Guide</a>
          </div>
          <div className="hero-visual-pane">
            <img src={getCardImage(heroBlog.image, 0)} alt={heroBlog.title} />
          </div>
        </section>
      )}

      <div className="layout-body-split" ref={blogSectionRef} style={{ scrollMarginTop: "20px" }}>
        <aside className="category-sidebar">
          <h3>Browse By Topic</h3>
          <ul className="category-list-wrapper">
            {categories.map((cat) => (
              <li
                key={cat}
                className={selectedCategory === cat ? "active-category" : ""}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </li>
            ))}
          </ul>
        </aside>

        <main className="editorial-main-stream">
          {loading ? (
            <div className="feed-status-loader">Updating resource streams...</div>
          ) : isViewAllMode ? (
            <section className="editorial-block-section">
              <div className="section-title-row" style={{ marginBottom: "24px" }}>
                <div>
                  <h2 style={{ fontSize: "24px", margin: 0 }}>All {selectedCategory} Articles</h2>
                  <p style={{ margin: "4px 0 0", color: "#666" }}>Showing {blogs.length} resources</p>
                </div>
                <button className="view-all-clear-btn" onClick={() => setIsViewAllMode(false)}>
                  ← Back to Sections
                </button>
              </div>

              {blogs.length === 0 ? (
                <div className="feed-status-loader">No articles found matching this topic.</div>
              ) : (
                <div className="latest-articles-grid-four" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
                  {blogs.map((article, idx) => (
                    <div key={article.id} className="latest-grid-card">
                      <img src={getCardImage(article.image, idx)} alt={article.title} />
                      <div className="grid-card-inner">
                        <span className="mini-card-badge">{article.topic}</span>
                        <h4>{article.title}</h4>
                        <p>{article.desc || "Complete deep-dive layout resource report data."}</p>
                        <div style={{ display: "flex", gap: "16px", marginTop: "12px", marginBottom: "12px", fontSize: "12px", color: "#64748b" }}>
                          <span>{formatDate(article.created_at)}</span>
                          <span>{calculateReadingTime(article.desc)} min read</span>
                        </div>
                        <a href={`/blog/${article.slug || article.id}`} className="card-inline-anchor">Read More</a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <section className="editorial-block-section">
                <div className="section-title-row">
                  <h3>Top Stories</h3>
                  <button className="view-all-clear-btn" onClick={handleViewAllTrigger}>
                    View all →
                  </button>
                </div>
                {topStories.length === 0 ? (
                  <div className="feed-status-loader" style={{ padding: "20px" }}>No sample stories in this category.</div>
                ) : (
                  <div className="top-stories-double-grid">
                    {topStories.map((story, idx) => (
                      <div key={story.id} className="top-story-card">
                        <img src={getCardImage(story.image, idx + 1)} alt={story.title} className="story-card-img" />
                        <div className="story-card-content">
                          <span className="mini-card-badge">{story.topic}</span>
                          <div className="card-meta-row">
                            <span>{formatDate(story.created_at)}</span>
                            <span>{calculateReadingTime(story.desc)} min read</span>
                          </div>
                          <h4>{story.title}</h4>
                          <p>{story.desc || "Everything you need to know about pricing shifts before signing."}</p>
                          <div className="card-read-footer">
                            <a href={`/blog/${story.slug || story.id}`}>Read More →</a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="editorial-block-section">
                <div className="section-title-row">
                  <h3>All Blog</h3>
                  <button className="view-all-clear-btn" onClick={handleViewAllTrigger}>
                    View all →
                  </button>
                </div>
                {latestArticles.length === 0 ? (
                  <div className="feed-status-loader" style={{ padding: "20px" }}>No recent articles in this category.</div>
                ) : (
                  <div className="latest-articles-grid-four">
                    {latestArticles.map((article, idx) => (
                      <div key={article.id} className="latest-grid-card">
                        <img src={getCardImage(article.image, idx + 3)} alt={article.title} />
                        <div className="grid-card-inner">
                          <span className="mini-card-badge">{article.topic}</span>
                          <div className="card-meta-row">
                            <span>{formatDate(article.created_at)}</span>
                            <span>{calculateReadingTime(article.desc)} min read</span>
                          </div>
                          <h4>{article.title}</h4>
                          <p>{article.desc || "Micro market data breakdowns extracted straight from property indexes."}</p>
                          <div className="card-read-footer">
                            <a href={`/blog/${article.slug || article.id}`}>Read More →</a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="editorial-block-section">
                <div className="section-title-row">
                  <h3>You Might Also Like</h3>
                  <button className="view-all-clear-btn" onClick={handleViewAllTrigger}>
                    View all →
                  </button>
                </div>
                {quickReads.length === 0 ? (
                  <div className="feed-status-loader" style={{ padding: "20px" }}>No quick reads in this category.</div>
                ) : (
                  <div className="quick-reads-vertical-list">
                    {quickReads.map((read, idx) => (
                      <div key={read.id} className="quick-read-row-item">
                        <div className="quick-read-thumb">
                          <img src={getCardImage(read.image, idx + 7)} alt={read.title} />
                        </div>
                        <div className="quick-read-meta-text">
                          <span className="inline-topic-tag">{read.topic}</span>
                          <div className="card-meta-row">
                            <span>{formatDate(read.created_at)}</span>
                            <span>{calculateReadingTime(read.desc)} min read</span>
                          </div>
                          <h4><a href={`/blog/${read.slug || read.id}`}>{read.title}</a></h4>
                          <p>{read.desc || "Background verification checks, quick tips, and updates."}</p>
                          <div className="card-read-footer">
                            <a href={`/blog/${read.slug || read.id}`}>Read More →</a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      <section className="also-read-section">
        <div className="also-read-header">
          <h3>Quick Read</h3>
          <p>More stories curated for your next rental move.</p>
        </div>
        <div className="also-read-grid">
          {blogs.slice(0, 4).map((article, idx) => (
            <article key={article.id} className="also-read-card">
              <img src={getCardImage(article.image, idx)} alt={article.title} />
              <div className="also-read-card-body">
                <div className="card-meta-row">
                  <span>{formatDate(article.created_at)}</span>
                  <span>{calculateReadingTime(article.desc)} min read</span>
                </div>
                <h4><a href={`/blog/${article.slug || article.id}`}>{article.title}</a></h4>
                <p>{article.desc || "Quick insights to help you pick the right property faster."}</p>
                <div className="card-read-footer">
                  <a href={`/blog/${article.slug || article.id}`}>Read More →</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;