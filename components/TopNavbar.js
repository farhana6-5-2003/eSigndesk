"use client";

import React from "react";
import { useRouter } from "next/navigation";

const TopNavbar = () => {
  const router = useRouter();

  const handleLogout = () => {
    // Clear all cookies
    if (typeof document !== "undefined") {
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
      });
    }
    // Prevent back navigation
    if (typeof window !== "undefined") {
      window.location.replace("/");
      window.history.pushState(null, "", "/");
      window.addEventListener("popstate", function () {
        window.location.replace("/");
      });
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex justify-between items-center">
      <div className="flex items-center">
        <h1 className="text-xl font-bold text-gray-800 ml-20">eSignDesk</h1>
      </div>

      <div className="flex items-center space-x-4">
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default TopNavbar;
