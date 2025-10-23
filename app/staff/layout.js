"use client";

import React from "react";
import TopNavbar from "../../components/TopNavbar";
import StaffSidebar from "../../components/StaffSidebar";
import StaffBottomNavbar from "../../components/StaffBottomNavbar";

export default function StaffLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <TopNavbar />

      {/* Main Content Area */}
      <div className="flex">
        {/* Sidebar for Desktop */}
        <StaffSidebar />

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 pt-16 pb-16 lg:pb-0">
          <div className="p-4 lg:p-6">{children}</div>
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <StaffBottomNavbar />
    </div>
  );
}
