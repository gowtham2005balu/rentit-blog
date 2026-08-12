"use client";

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabaseClient";
import "../index.css";

function BlogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogDetail() {
      setLoading(true);
      try {
        let { data, error } = await supabase
          .from("blogs")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (error || !data) {
          const { data: slugData, error: slugError } = await supabase
            .from("blogs")
            .select("*")
            .eq("slug", id)
            .maybeSingle();

          if (!slugError && slugData) {
            data = slugData;
          }
        }

        if (!data) {
          const { data: fallbackList } = await supabase.from("blogs").select("*").limit(1);
          if (fallbackList && fallbackList.length > 0) {
            data = fallbackList[0];
          }
        }

        setBlog(data);
      } catch (error) {
        console.error("Error retrieving blog content record:", error.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchBlogDetail();
    }
  }, [id]);

  if (loading) {
    return <div className="feed-status-loader">Loading article data streams...</div>;
  }

  if (!blog) {
    return (
      <div className="feed-status-loader">
        <p>No articles found in your database table.</p>
        <button onClick={() => navigate("/")} className="view-all-clear-btn" style={{ marginTop: "16px" }}>
          ← Back to Home
        </button>
      </div>
    );
  }

  const displayTitle = blog.title ? blog.title.replace(/<[^>]*>/g, '') : "Chennai's Best Neighbourhoods for Renters in 2026";
  const displayTopic = blog.topic || "CITY GUIDE";
  const displayDesc = blog.desc || blog.meta_description || "From the bustling streets of T. Nagar to the tech corridors of OMR — a complete insider guide to finding your perfect home in India's coastal metro.";
  const displayContent = blog.content || blog.desc || "This guide covers Chennai's top neighborhoods, rental rates, and local amenities.";

  const formatDate = (dateString) => {
    const fallback = new Date("2026-06-03");
    if (!dateString) return fallback.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  const calculateReadingTime = (text) => {
    if (!text) return "12";
    const wordsPerMinute = 200;
    const wordCount = text.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute)).toString();
  };

  const renderHeroTitle = (title) => {
    const highlight = /Neighbourhoods/i;
    if (!highlight.test(title)) {
      return title;
    }
    return title.split(highlight).reduce((acc, part, index, arr) => {
      acc.push(<span key={`part-${index}`}>{part}</span>);
      if (index < arr.length - 1) {
        acc.push(
          <span key={`highlight-${index}`} className="detail-title-highlight">
            Neighbourhoods
          </span>
        );
      }
      return acc;
    }, []);
  };

  return (
    <div className="blog-detail-page">
      <nav className="rentit-navbar detail-navbar">
        <div className="rentit-logo" onClick={() => navigate("/")}>
          <span>RENT</span>
          <span>IT</span>
        </div>
        <div className="rentit-links detail-nav-links">
          <a onClick={() => navigate("/")}>Home</a>
          <a onClick={() => navigate("/")}>Blog</a>
          <a
            href="https://play.google.com/store"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download
          </a>
        </div>
        <div className="rentit-nav-buttons detail-nav-buttons">
          <button className="post-btn">+ Post Your Property</button>
          <button className="find-btn">Find a Home</button>
        </div>
      </nav>

      <header className="detail-hero detail-hero-split">
        <div className="detail-hero-left">
          <span className="detail-hero-topic">CITY GUIDE</span>
          <div className="detail-meta">
            <span>{formatDate(blog.created_at)}</span>
          </div>
          <h1>
            {displayTitle.split(" ").map((word, index) => {
              if (index === 1) {
                return <span key={word} className="detail-title-highlight">{word} </span>;
              }
              return <span key={word}>{word} </span>;
            })}
          </h1>
          <p className="detail-hero-desc">{displayDesc.replace(/<[^>]*>/g, '')}</p>
          <div className="detail-hero-actions">
            <a className="detail-hero-btn" href={`/blog/${blog.slug || blog.id}`}>
              Read the Guide →
            </a>
            <span className="detail-hero-readtime">{calculateReadingTime(displayContent)} min read</span>
          </div>
        </div>
        <div className="detail-hero-right">
          <div className="detail-hero-right-overlay">
            <span>Chennai Skyline Photography</span>
          </div>
          <div className="detail-hero-right-chip">Marina Beach, Chennai</div>
        </div>
      </header>

      <div className="layout-body-split detail-layout-split">
        <main className="editorial-main-stream detail-article-section">
          <article className="detail-article-content">
            <div className="html-injected-container">
              {blog.content ? (
                <div dangerouslySetInnerHTML={{ __html: blog.content }} />
              ) : (
                displayContent.split("\n\n").map((paragraph, index) => (
                  <p key={index}>{paragraph.replace(/<[^>]*>/g, '')}</p>
                ))
              )}
            </div>

            <div className="detail-quote-box">
              <p>
                Living in Adyar meant I could walk to the university, cycle to the beach, and still be at a decent restaurant by evening. No other neighborhood gives you that trinity.
              </p>
              <cite>— Kavitha Ramaswamy, PhD Student, IIT Madras</cite>
            </div>

            <div className="detail-tip-box">
              <div className="detail-tip-icon">💡</div>
              <div>
                <strong>Pro Tip for Smart Renters</strong>
                <p>
                  Target secondary side structures off the main avenues for better lease options and higher negotiation space. Avoid direct transit turnpikes if baseline background noise is a concern.
                </p>
              </div>
            </div>

            <div className="detail-cta-box">
              <a
                href="https://play.google.com/store/apps/details?id=com.zuntra.rentit&pcampaignid=web_share"
                target="_blank"
                rel="noopener noreferrer"
              >
                Get the blog on RentIt
              </a>
            </div>
          </article>
        </main>

        <aside className="detail-sidebar">
          <div className="author-card">
            <div className="author-card-header">
              <div className="author-avatar-circle">👤</div>
              <div>
                <h4>{blog.author_name || "Riya Kapoor"}</h4>
                <p>Senior Real Estate Writer</p>
              </div>
            </div>
            <p>
              Has tracked local housing shifts and rental ecosystems across major metropolitan regions for over 7 years.
            </p>
            <button className="detail-follow-btn">Follow Author</button>
          </div>

          <div className="newsletter-card">
            <h4>Get Weekly Rental Insights</h4>
            <p>Join 35,000+ subscribers getting premium neighborhood reports delivered every Thursday.</p>
            <form onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="you@email.com" required />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BlogDetail;