// src/components/Navbar.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="logo">
        <span className="logo-dot"></span> Huzzler
      </Link>

      <nav className="nav-links">
        <Link to="/">Home</Link>
        <a href="https://rentit-blog.onrender.com/">Blogs</a>
        <a href="/#download">Download</a>
      </nav>

      <div className="dropdown-menu">
        <a href="#">Marketing site <span className="arrow">▼</span></a>
      </div>
    </header>
  );
}