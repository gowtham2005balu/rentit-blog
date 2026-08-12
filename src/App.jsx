// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/home";
import BlogDetails from "./pages/blogdetail";

// 1. Navbar Component (Built right in!)
function Navbar() {

}

// 2. Footer Component (Built right in!)
function Footer() {

}

// 3. Main Application Router
export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog/:id" element={<BlogDetails />} />
      </Routes>
      <Footer />
    </Router>
  );
}