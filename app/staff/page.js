"use client";
import { useRouter } from "next/navigation";

export default function StaffDashboard() {
  const router = useRouter();

  const handleLogout = () => {
    router.push("/");
  };

  return (
    <div>
      <h1>Staff Dashboard</h1>
    </div>
  );
}
