"use client";
import React, { useEffect, useState } from "react";
import cookies from "js-cookie";

function StaffProfilePage() {
  const [staff, setStaff] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signatureFile, setSignatureFile] = useState(null);

  useEffect(() => {
    const userId = cookies.get("staffId"); // _id stored in cookie
    if (!userId) {
      setError("No userId cookie found. Please log in again.");
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8000/api/staff/${userId}/`, {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load staff");
        return res.json();
      })
      .then((data) => {
        setStaff(data);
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
    setStaff((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setSignatureFile(e.target.files[0]);
  };

const handleSave = async () => {
  const userId = cookies.get("staffId");
  if (!userId) {
    alert("No userId cookie found");
    return;
  }

  try {
    // build FormData with all fields
    const fd = new FormData();
    fd.append("name", staff.name || "");
    fd.append("email", staff.email || "");
    fd.append("department", staff.department || "");
    fd.append("designation", staff.designation || "");
    fd.append("password", staff.password || "");
    // append file only if changed
    if (signatureFile) {
      fd.append("signature_image", signatureFile);
    }

    const res = await fetch(`http://localhost:8000/api/staff/${userId}/`, {
      method: "PUT",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error("Failed to save");
    const data = await res.json();
    setStaff(data);
    setEditing(false);
    setSignatureFile(null); // reset file
    alert("Profile updated successfully!");
  } catch (err) {
    console.error(err);
    alert("Update failed: " + err.message);
  }
};




  if (loading) return <div>Loading profile…</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!staff) return <div>No staff data found.</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Staff Profile</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={staff.name || ""}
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
              value={staff.email || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Staff ID
            </label>
            <input
              type="text"
              name="staffid"
              value={staff.staffid || ""}
              disabled
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Department
            </label>
            <input
              type="text"
              name="department"
              value={staff.department || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Designation
            </label>
            <input
              type="text"
              name="designation"
              value={staff.designation || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="text"
              name="password"
              value={staff.password || ""}
              onChange={handleChange}
              disabled={!editing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Signature Image
            </label>
            {staff.signature_imageurl && (
              <img
                src={staff.signature_imageurl}
                alt="Signature"
                className="h-16 mt-2"
              />
            )}
            {editing && (
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="mt-2 block w-full text-sm text-gray-500"
              />
            )}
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

export default StaffProfilePage;
