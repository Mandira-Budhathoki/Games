"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation"; // to detect current page

const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname(); // current route

  const games = [
    { name: "Tic Tac Toe", href: "/Tic-tac-toe" },
    { name: "Snake", href: "/Snake" },
    { name: "Word challenge", href: "/Rps" },
    { name: "Reaction dash", href: "/Sliding-puzzle" },
   
    { name: "Memory Game", href: "/memoryy" },
    { name: "Brick Beaker", href: "/Pong" },
  ];

  return (
    <header className="w-full bg-blue-600 p-4 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between">
        {/* Site Title */}
        <Link
          href="/"
          className="text-white text-3xl font-bold hover:text-yellow-300 transition-colors duration-500"
        >
          Mini Game Zone
        </Link>

        {/* Hamburger for mobile */}
        <button
          className="text-white sm:hidden focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✖" : "☰"}
        </button>

        {/* Navigation Links */}
        <nav
          className={`${
            menuOpen ? "flex" : "hidden"
          } sm:flex flex-col sm:flex-row sm:items-center gap-3 mt-3 sm:mt-0`}
        >
          {games.map((game) => (
            <Link
              key={game.name}
              href={pathname === game.href ? "#" : game.href} // prevent same-page navigation
              className={`px-4 py-2 rounded-lg shadow-md font-semibold transition transform ${
                pathname === game.href
                  ? "bg-gray-400 cursor-not-allowed text-gray-700"
                  : "bg-white text-gray-800 hover:scale-105 hover:bg-blue-400"
              }`}
              onClick={(e) => {
                if (pathname === game.href) e.preventDefault(); // stop same-page navigation
              }}
            >
              {game.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
