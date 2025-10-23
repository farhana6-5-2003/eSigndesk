"use client";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();

  const handleLogout = () => {
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      

     <h1 className="text-3xl font-bold text-gray-800 p-6">Admin Dashboard</h1>
    </div>
  );
}
