"use client";

import React, { useEffect, useState } from "react";
import cookies from "js-cookie";

function StaffMyDocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [query, setQuery] = useState("");
  // use userId cookie value as staff id per backend expectation
  const staffId = cookies.get("userId");

  useEffect(() => {
    if (!staffId) return;
    (async () => {
      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/staff/${staffId}/documents/`
        );
        if (!res.ok) {
          const text = await res.text();
          console.error("Bad response:", res.status, text);
          return;
        }
        const { documents } = await res.json();
        // backend may return array directly or an object with `documents`
        setDocs(
          Array.isArray(documents)
            ? documents
            : Array.isArray(res)
            ? res
            : (await res.json()) || []
        );
      } catch (err) {
        console.error("Error fetching docs:", err);
      }
    })();
  }, [staffId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-black">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-black">
          My Documents
        </h1>
        <p className="mt-1 text-black">View and manage your documents</p>
      </div>

      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by student name..."
          className="w-full border rounded px-3 py-2"
        />
      </div>

      {docs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <svg
            className="mx-auto h-12 w-12 text-black"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-black">No documents</h3>
          <p className="mt-1 text-sm text-black">
            You currently have no documents.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow divide-y divide-gray-200">
          {docs
            .filter((d) => {
              if (!query) return true;
              const name = d.student?.name || "";
              return name.toLowerCase().includes(query.toLowerCase());
            })
            .map((doc) => (
              <div key={doc.form_id} className="p-4 sm:p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-medium text-black">
                      {doc.template?.title || doc.template_title || "Untitled"}
                    </h3>
                    <p className="text-sm text-black">
                      Student: {doc.student?.name} ({doc.student?.regno})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === doc.form_id ? null : doc.form_id
                        )
                      }
                      className="inline-flex items-center px-3 py-2 border rounded text-sm bg-gray-50 hover:bg-gray-100"
                    >
                      {expandedId === doc.form_id ? "Hide" : "Details"}
                    </button>
                  </div>
                </div>

                {expandedId === doc.form_id && (
                  <div className="mt-4 space-y-4">
                    <div className="bg-gray-50 p-3 rounded-md overflow-x-auto">
                      <pre className="text-sm text-black whitespace-pre-wrap">
                        {JSON.stringify(doc.form_data, null, 2)}
                      </pre>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-black">
                        Remark
                      </label>
                      <p className="mt-1 text-black">
                        {doc.staff_decision?.remarks || "-"}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <div className="text-sm text-black self-center">
                        Status: {doc.staff_decision?.status || doc.status}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default StaffMyDocumentsPage;
