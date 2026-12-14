import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <span className="font-bold text-slate-800">
          Ship<span className="text-[#FF6600]">ora</span> Logistics
        </span>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-slate-800">
            Home
          </Link>
          <Link to="/track" className="hover:text-slate-800">
            Tracking
          </Link>
          <Link to="/ship" className="hover:text-slate-800">
            Ship Now
          </Link>
          <Link to="/contact" className="hover:text-slate-800">
            Contact
          </Link>
          <Link to="/admin" className="hover:text-slate-800">
            Administration
          </Link>
        </div>
        <span>© 2026 Shipora Express. All rights reserved.</span>
      </div>
    </footer>
  );
}
