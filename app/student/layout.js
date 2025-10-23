"use client";

import React from "react";
import TopNavbar from "../../components/TopNavbar";
import Sidebar from "../../components/Sidebar";
import BottomNavbar from "../../components/BottomNavbar";

export default function StudentLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <TopNavbar />

      {/* Main Content Area */}
      <div className="flex">
        {/* Sidebar for Desktop */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 pt-16 pb-16 lg:pb-0">
          <div className="p-4 lg:p-6">{children}</div>
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNavbar />
    </div>
  );
}
