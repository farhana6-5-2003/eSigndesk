"use client";
import React, { useEffect, useState } from "react";
import cookies from "js-cookie";

// read regno from cookie "regno"
// function getRegnoFromCookie() {
//   if (typeof document === "undefined") return null;
//   const match = document.cookie.match(/(?:^|;\s*)regno=([^;]+)/);
//   return match ? decodeURIComponent(match[1]) : null;
// }

function ProfilePage() {
  const [student, setStudent] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // const regno = getRegnoFromCookie();
    const regno = cookies.get("regno");
    if (!regno) {
      setError("No regno cookie found. Please log in again.");
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8000/api/students/${regno}/`, {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load student");
        return res.json();
      })
      .then((data) => {
        setStudent(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const regno = cookies.get("regno");
    if (!regno) {
      alert("No regno cookie found");
      return;
    }

    fetch(`http://localhost:8000/api/students/${regno}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(student),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to save");
        return res.json();
      })
      .then((data) => {
        setStudent(data);
        setEditing(false);
        alert("Profile updated successfully!");
      })
      .catch((err) => {
        console.error(err);
        alert("Update failed: " + err.message);
      });
  };

  if (loading) return <div>Loading profile…</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!student) return <div>No student data found.</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={student.name || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={student.email || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Reg No
            </label>
            <input
              type="text"
              name="regno"
              value={student.regno || ""}
              disabled // don’t let user change regno
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Course
            </label>
            <input
              type="text"
              name="course"
              value={student.course || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Year
            </label>
            <input
              type="number"
              name="year"
              value={student.year || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Phone No
            </label>
            <input
              type="text"
              name="phone_no"
              value={student.phone_no || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="text"
              name="password"
              value={student.password || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
        </div>
        <div className="mt-6 flex gap-4">
          {!editing ? (
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          ) : (
            <>
              <button
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                onClick={handleSave}
              >
                Save Changes
              </button>
              <button
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
