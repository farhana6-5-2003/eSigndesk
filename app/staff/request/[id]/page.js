"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function StaffRequestDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const staffId = Cookies.get("userId");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remark, setRemark] = useState("");

  useEffect(() => {
    if (!staffId || !id) {
      setLoading(false);
      return;
    }
    fetch(`http://127.0.0.1:8000/api/staff/request/${staffId}/`)
      .then((res) => res.json())
      .then((data) => {
        const found = Array.isArray(data)
          ? data.find((d) => d._id === id)
          : null;
        setDetail(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [staffId, id]);

  const action = async (type) => {
    if (!detail) return;
    await fetch(`/api/staff/form-requests/${staffId}/${detail._id}/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remark }),
    });
    router.back();
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (!detail)
    return (
      <div className="p-4">
        <button className="text-blue-600 mb-4" onClick={() => router.back()}>
          ← Back
        </button>
        <div className="text-gray-600">Document not found.</div>
      </div>
    );

  return (
    <div className="p-4">
      <button className="text-blue-600 mb-4" onClick={() => router.back()}>
        ← Back
      </button>
      <div className="bg-white rounded-lg shadow p-4">
        <h1 className="text-2xl font-bold text-blue-700 mb-2">
          {detail.title}
        </h1>
        <div className="text-gray-700 mb-2">Issued by: {detail.issued_by}</div>
        <div className="text-gray-600 mb-4">{detail.description}</div>

        <div className="space-y-3 mb-4">
          {detail.fields?.map((field, idx) => (
            <div key={idx}>
              <label className="block text-gray-800 font-semibold mb-1">
                {field.label}
              </label>
              <div className="border rounded px-3 py-2 bg-gray-50 text-black">
                {field.value}
              </div>
            </div>
          ))}
        </div>

        <label className="block text-gray-800 font-semibold mb-1">Remark</label>
        <input
          type="text"
          className="border rounded w-full py-2 px-3 text-black mb-4"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          placeholder="Add a remark (optional)"
        />

        <div className="flex gap-3">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded"
            onClick={() => action("approve")}
          >
            Approve
          </button>
          <button
            className="bg-gray-300 text-blue-700 px-4 py-2 rounded"
            onClick={() => action("reject")}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
