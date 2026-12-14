import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `py-1 border-b-2 transition text-[1.1em] tracking-wider ${
      isActive
        ? "border-[#FF6600] text-white"
        : "border-transparent text-purple-100 hover:text-white"
    }`;

  return (
    <header className="bg-[#4D148C] text-white sticky top-0 z-30 shadow-sm py-2 md:py-5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-1 text-2xl font-extrabold tracking-tight"
        >
          <span>Swift</span>
          <span className="text-[#FF6600]">Ex</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            Tracking
          </NavLink>
          <NavLink to="/ship" className={navLinkClass}>
            Ship Now
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            Administration
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center">
          <Link
            to="/ship"
            className="bg-[#FF6600] hover:bg-[#e65c00] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded transition"
          >
            Create Shipment
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded text-white hover:bg-purple-900 cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#3d0f70] px-4 pt-2 pb-5 flex flex-col gap-3 border-t border-purple-800 text-sm font-medium">
          <NavLink
            to="/"
            end
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 text-white hover:text-[#FF6600]"
          >
            Home
          </NavLink>
          <NavLink
            to="/track"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 text-white hover:text-[#FF6600]"
          >
            Tracking
          </NavLink>
          <NavLink
            to="/ship"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 text-white hover:text-[#FF6600]"
          >
            Ship Now
          </NavLink>
          <NavLink
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 text-white hover:text-[#FF6600]"
          >
            Contact
          </NavLink>
          <NavLink
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 text-white hover:text-[#FF6600] hidden"
          >
            Administration
          </NavLink>
        </div>
      )}
    </header>
  );
}
