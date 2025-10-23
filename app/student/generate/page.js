"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import cookies from "js-cookie";
function GeneratePage() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [formData, setFormData] = useState({});
  const [staffList, setStaffList] = useState([]);
  const [numSenders, setNumSenders] = useState(0);
  const [selectedStaff, setSelectedStaff] = useState([]);

  useEffect(() => {
    // fetch templates
    fetch("http://localhost:8000/api/form-templates")
      .then((res) => res.json())
      .then((data) => setTemplates(data))
      .catch((err) => console.error("Failed to fetch templates", err));

    // fetch staff list
    fetch("http://localhost:8000/api/staff")
      .then((res) => res.json())
      .then((data) => setStaffList(data))
      .catch((err) => console.error("Failed to fetch staff", err));
  }, []);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setFormData({});
    setNumSenders(0);
    setSelectedStaff([]);
  };

  const handleInputChange = (label, value) => {
    setFormData((prev) => ({ ...prev, [label]: value }));
  };

  const handleNumSendersChange = (value) => {
    const num = parseInt(value, 10) || 0;
    setNumSenders(num);
    setSelectedStaff(Array(num).fill(""));
  };

  const handleStaffSelectChange = (index, staffId) => {
    const newStaff = [...selectedStaff];
    newStaff[index] = staffId;
    setSelectedStaff(newStaff);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const stdid = cookies.get("userId");
    const payload = {
      studentid : stdid,
      templateId: selectedTemplate.id,
      data: formData,
      staff_ids: selectedStaff.filter((id) => id),
    };
    console.log("Submitting payload:", payload);

    fetch(`http://localhost:8000/api/form-requests/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Document sent successfully!");
        setSelectedTemplate(null);
      })
      .catch(() => alert("Failed to send document"));
  };

  return (
    <div className="max-w-7xl mx-auto">
      {!selectedTemplate ? (
        <>
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-black">Generate / Send Document</h1>
            <p className="mt-2 text-gray-700">
              Select a document template to start
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((template, idx) => (
              <div
                key={String(template._id) + "-" + idx}
                className="bg-white border border-gray-300 rounded-lg shadow p-6 text-center"
              >
                <button
                  className="flex flex-col items-center gap-3 cursor-pointer hover:bg-gray-100 p-4 rounded-lg transition-colors w-full"
                  onClick={() => handleSelectTemplate(template)}
                >
                  <Image
                    src="/iconform.webp"
                    alt={template.title}
                    width={80}
                    height={80}
                    className="rounded-lg"
                  />
                  <span className="text-black text-lg font-medium">
                    {template.title}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <form
          className="bg-white border border-gray-300 rounded-lg shadow p-8 max-w-2xl mx-auto mt-16"
          onSubmit={handleSubmit}
        >
          <h1 className="text-4xl font-extrabold text-black mb-2 text-center">
            {selectedTemplate.title}
          </h1>
          <h2 className="text-xl text-gray-700 mb-6 text-center">
            Issued by: {selectedTemplate.issued_by}
          </h2>

          {/* sender details FIRST */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-lg">
                Number of Senders
              </label>
              <input
                type="number"
                min="0"
                className="border border-gray-400 rounded w-full py-3 px-4 text-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                value={numSenders}
                onChange={(e) => handleNumSendersChange(e.target.value)}
              />
            </div>

            {Array.from({ length: numSenders }).map((_, idx) => (
              <div key={`sender-${idx}`}>
                <label className="block text-gray-800 font-semibold mb-2 text-lg">
                  Select Sender {idx + 1}
                </label>
                <select
                  className="border border-gray-400 rounded w-full py-3 px-4 text-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                  value={selectedStaff[idx] || ""}
                  onChange={(e) =>
                    handleStaffSelectChange(idx, e.target.value)
                  }
                >
                  <option key="default" value="">
                    -- Select Staff --
                  </option>
                  {staffList.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* form fields */}
          <div className="space-y-6">
            {selectedTemplate.fields.map((field, idx) => (
              <div key={`field-${idx}`}>
                <label className="block text-gray-800 font-semibold mb-2 text-lg">
                  {field.label}
                </label>
                {field.type === "text" && (
                  <input
                    type="text"
                    className="border border-gray-400 rounded w-full py-3 px-4 text-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    required={field.required}
                    value={formData[field.label] || ""}
                    onChange={(e) =>
                      handleInputChange(field.label, e.target.value)
                    }
                  />
                )}
                {field.type === "textarea" && (
                   <textarea
                    className="border border-gray-400 rounded w-full py-3 px-4 text-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-black resize-none"
                    required={field.required}
                    value={formData[field.label] || ""}
                    onChange={(e) => {
                      handleInputChange(field.label, e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = e.target.scrollHeight + "px";
                    }}
                    style={{ minHeight: "48px", overflow: "hidden" }}
                  />
                )}
                {field.type === "radio" &&
                  field.options &&
                  field.options.length > 0 && (
                    <div className="flex gap-6 mt-2">
                      {field.options.map((opt, i) => (
                        <label
                          key={`${field.label}-${opt}-${i}`}
                          className="flex items-center gap-2 text-lg text-black"
                        >
                          <input
                            type="radio"
                            name={field.label}
                            value={opt}
                            checked={formData[field.label] === opt}
                            onChange={() =>
                              handleInputChange(field.label, opt)
                            }
                            className="accent-black w-5 h-5"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="bg-black text-white py-3 px-6 rounded-lg text-lg font-bold hover:bg-gray-800 w-full mt-8"
          >
            Send
          </button>
          <button
            type="button"
            className="mt-4 text-gray-700 underline w-full text-center"
            onClick={() => setSelectedTemplate(null)}
          >
            Back
          </button>
        </form>
      )}
    </div>
  );
}

export default GeneratePage;
