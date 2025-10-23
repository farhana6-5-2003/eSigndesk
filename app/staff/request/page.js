"use client";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function StaffRequestPage() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remark, setRemark] = useState("");
  const staffId = Cookies.get("userId");

  // Fetch requests for the staff
  useEffect(() => {
    if (!staffId) {
      setLoading(false);
      return;
    }
    fetch(`http://127.0.0.1:8000/api/staff/request/${staffId}/`)
      .then((res) => res.json())
      .then((data) => {
        setRequests(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [staffId]);

  // Approve a request
  const handleApprove = () => {
    if (!selected) return;
    fetch(`http://localhost:8000/api/staff/request/${staffId}/${selected.form_id}/approve/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remark }),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Approved!");
        setRequests((prev) =>
          prev.filter((r) => r.form_id !== selected.form_id)
        );
        setSelected(null);
        setRemark("");
      });
  };

  // Reject a request
  const handleReject = () => {
    if (!selected) return;
    fetch(`http://localhost:8000/api/staff/request/${staffId}/${selected.form_id}/reject/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remark }),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Rejected!");
        setRequests((prev) =>
          prev.filter((r) => r.form_id !== selected.form_id)
        );
        setSelected(null);
        setRemark("");
      });
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 max-w-7xl mx-auto py-8 px-2">
      {/* Request list */}
      <div className="md:w-1/3 w-full">
        <h2 className="text-xl font-bold mb-4 text-blue-700">
          Documents to Sign
        </h2>
        {loading ? (
          <div>Loading...</div>
        ) : requests.length === 0 ? (
          <div className="text-gray-500">No requests found.</div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {requests.map((req) => (
              <li
                key={req.form_id}
                className={`p-4 cursor-pointer hover:bg-blue-50 ${
                  selected && selected.form_id === req.form_id
                    ? "bg-blue-100"
                    : ""
                }`}
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 768) {
                    router.push(`/staff/request/${req.form_id}`);
                  } else {
                    setSelected(req);
                  }
                }}
              >
                {/* Show form title instead of form_id */}
                <div className="font-medium text-blue-900">
                  {req.form_title}
                </div>
                {/* Show student details */}
                <div className="text-sm text-gray-600">
                  Student: {req.student?.name} ({req.student?.regno})
                </div>
                <div className="text-sm text-gray-500">
                  Status: {req.my_approval.status}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Request details */}
      <div className="md:w-2/3 w-full hidden md:block">
        {selected ? (
          <div className="bg-white rounded-lg shadow p-6">
            {/* Show form title */}
            <h3 className="text-2xl font-bold text-blue-700 mb-2">
              {selected.form_title}
            </h3>

            {/* Student details */}
            <div className="mb-2 text-gray-700">
              <strong>Student Name:</strong> {selected.student?.name}
            </div>
            <div className="mb-2 text-gray-700">
              <strong>Reg No:</strong> {selected.student?.regno}
            </div>
            <div className="mb-2 text-gray-700">
              <strong>Department:</strong> {selected.student?.course}
            </div>

            <div className="mb-4 text-gray-600">
              <strong>Template:</strong> {selected.template?.title}
            </div>

            <div className="space-y-4 mb-4">
              {Object.entries(selected.form_data).map(([key, value], idx) => (
                <div key={idx}>
                  <label className="block text-gray-800 font-semibold mb-1">
                    {key}
                  </label>
                  <div className="border rounded px-3 py-2 bg-gray-50 text-black">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label className="block text-gray-800 font-semibold mb-1">
                Remark
              </label>
              <input
                type="text"
                className="border rounded w-full py-2 px-3 text-black"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Add a remark (optional)"
              />
            </div>

            <div className="flex gap-4">
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium"
                onClick={handleApprove}
              >
                Approve
              </button>
              <button
                className="bg-gray-300 text-blue-700 px-4 py-2 rounded hover:bg-gray-400 font-medium"
                onClick={handleReject}
              >
                Reject
              </button>
            </div>
          </div>
        ) : (
          <div className="text-gray-500 md:block hidden">
            Select a document to view details
          </div>
        )}
      </div>
    </div>
  );
}
