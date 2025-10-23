// "use client";

// import React, { useEffect, useState } from "react";
// import cookies from "js-cookie";

// function MyDocumentsPage() {
//   const [forms, setForms] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
  
// const handleDownload = async (form_id, template_name) => {
//   try {
//     const res = await fetch(`/api/forms/download/${form_id}/`);
//     if (!res.ok) throw new Error("Failed to download file");

//     const blob = await res.blob();
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = template_name + ".pdf";
//     a.click();
//     window.URL.revokeObjectURL(url);
//   } catch (err) {
//     console.error(err);
//     alert(err.message);
//   }
// };


//   useEffect(() => {
//     const studentId = cookies.get("userId");
//     if (!studentId) {
//       setError("Student ID not found in cookies.");
//       setLoading(false);
//       return;
//     }

//     const fetchForms = async () => {
//       try {
//         // const res = await fetch(`/api/forms/student/${studentId}/`);
//         const res = await fetch(`http://127.0.0.1:8000/api/forms/student/${studentId}/`);

        
//         // Check if response is OK
//         if (!res.ok) {
//           const text = await res.text(); // get HTML or error message
//           console.error("API error response:", text);
//           throw new Error(`Failed to fetch forms. Status: ${res.status}`);
//         }

//         const data = await res.json();
//         setForms(data.forms || []);
//       } catch (err) {
//         console.error(err);
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchForms();
//   }, []);

//   const getDotColor = (status) => {
//     if (status === "approved") return "bg-green-500";
//     if (status === "rejected") return "bg-red-500";
//     return "bg-orange-500";
//   };

//   const isDownloadable = (form) => {
//     return form.staff_approvals.every((a) => a.status === "approved");
//   };

//   if (loading) {
//     return <div className="text-center py-12">Loading...</div>;
//   }

//   if (error) {
//     return (
//       <div className="text-center py-12 text-red-600">
//         Error: {error}
//       </div>
//     );
//   }

//   if (forms.length === 0) {
//     return (
//       <div className="text-center py-12">
//         No documents found.
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto">
//       <h1 className="text-3xl font-bold text-gray-900 mb-4">My Documents</h1>

//       <div className="bg-white rounded-lg shadow overflow-hidden divide-y divide-gray-200">
//         {forms.map((form) => (
//           <div
//             key={form.form_id}
//             className="p-6 flex flex-col md:flex-row md:items-center md:justify-between"
//           >
//             <div className="flex-1">
//               <h3 className="text-lg font-semibold text-gray-900">
//                 {form.template_name || "Untitled Document"}
//               </h3>
//               <p className="text-sm text-gray-500">Status: {form.status}</p>

//               <div className="mt-2 flex space-x-2">
//                 {form.staff_approvals.map((approval, index) => (
//                   <div key={index} className="flex items-center space-x-1">
//                     <span
//                       className={`h-3 w-3 rounded-full ${getDotColor(
//                         approval.status
//                       )}`}
//                     ></span>
//                     <span className="text-xs text-gray-600">Staff {index + 1}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>

//           {isDownloadable(form) && (
//   <div className="mt-4 md:mt-0">
//  <button
//   onClick={() => handleDownload(form.form_id, form.template_name || "document")}
// >
//   Download
// </button>


//   </div>
//  )}
 
 

//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default MyDocumentsPage;


"use client";

import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";

export default function MyDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const studentId = Cookies.get("userId");
    if (!studentId) {
      setError("Student ID not found in cookies.");
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8000/api/student/${studentId}/documents/`)
      .then((res) => {
        if (!res.ok)
          throw new Error(`Failed to fetch documents (${res.status})`);
        return res.json();
      })
      .then((data) => {
        // set documents directly from response; don't special-case backend messages
        setDocuments(data.documents || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const dotForStatus = (s) => {
    if (s === "approved") return "bg-green-500";
    if (s === "rejected") return "bg-red-500";
    return "bg-yellow-500";
  };

  const allApproved = (doc) =>
    (doc.staff_approvals || []).every((a) => a.status === "approved");

const handleDownload = async (doc) => {
  try {
    const { jsPDF } = await import("jspdf");

    const pdf = new jsPDF("p", "mm", "a4");
    const leftMargin = 20;
    const rightMargin = 20;
    const usableWidth = 210 - leftMargin - rightMargin;
    let y = 20;

    // ---------- HEADER ----------
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("MUTHOOT INSTITUTE OF TECHNOLOGY & SCIENCE", 105, y, { align: "center" });
    y += 8;
    pdf.text("VARIKOLI", 105, y, { align: "center" });

    // ---------- META ----------
    y += 15;
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Title: ${doc.template?.title || "Untitled"}`, leftMargin, y);
    y += 7;
    pdf.text(`Issued by: ${doc.template?.issued_by || "-"}`, leftMargin, y);
    y += 7;
    const date = doc.submitted_at
      ? new Date(doc.submitted_at).toLocaleDateString()
      : "-";
    pdf.text(`Date: ${date}`, leftMargin, y);
    pdf.text("Place: Puthencruz", 150, y);

    // ---------- STUDENT ----------
    y += 12;
    pdf.setFont("helvetica", "bold");
    pdf.text("From:", leftMargin, y);
    pdf.setFont("helvetica", "normal");

    const s = doc.student || {};
    const studentDetails = [
      `Name: ${s.name || "-"}`,
      `Reg No: ${s.regno || "-"}`,
      `Email: ${s.email || "-"}`,
      `Course: ${s.course || "-"}`,
      `Year: ${s.year || "-"}`,
      `Phone: ${s.phone_no || "-"}`
    ];
    y += 7;
    for (const line of studentDetails) {
      if (y > 270) { pdf.addPage(); y = 20; }
      pdf.text(line, leftMargin + 10, y);
      y += 6;
    }

    // ---------- FORM DATA ----------
    y += 10;
    pdf.setFont("helvetica", "bold");
    pdf.text("Form Data:", leftMargin, y);
    y += 6;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);

    const formData = doc.form_data || {};
    for (const [key, value] of Object.entries(formData)) {
      if (y > 260) { pdf.addPage(); y = 20; }

      // Draw key on one line
      pdf.setFont("helvetica", "bold");
      pdf.text(`${key}:`, leftMargin, y);
      y += 5;

      // Draw justified text value
      pdf.setFont("helvetica", "normal");
      const wrappedLines = pdf.splitTextToSize(String(value), usableWidth - 10);

      for (const line of wrappedLines) {
        if (y > 270) { pdf.addPage(); y = 20; }
        pdf.text(line, leftMargin + 10, y, { align: "left" });
        y += 6;
      }

      y += 3; // gap between key/value pairs
    }

    // ---------- APPROVALS ----------
    if (y > 260) { pdf.addPage(); y = 20; }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text("Approved by:", leftMargin, y);
    pdf.setFont("helvetica", "normal");
    y += 10;

    const approvals = doc.staff_approvals || [];
    const cellWidth = 55; // 3 per row
    const cellHeight = 40;
    const colsPerRow = 3;

    for (let i = 0; i < approvals.length; i++) {
      if (y > 260) { pdf.addPage(); y = 20; }

      const col = i % colsPerRow;
      const rowX = leftMargin + col * (cellWidth + 5);

      const a = approvals[i];
      const staff = a.staff || {};
      const name = staff.name || "Staff";
      const designation = staff.designation || "-";
      const dept = staff.department || "-";
      const dateText = a.approved_at
        ? new Date(a.approved_at).toLocaleDateString()
        : "-";
      const sigUrl = staff.signature_imageurl;

      // Draw bordered cell
      pdf.setDrawColor(180);
      pdf.rect(rowX, y, cellWidth, cellHeight);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.text(name, rowX + 2, y + 6);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text(`${designation} – ${dept}`, rowX + 2, y + 12);
      pdf.text(`Date: ${dateText}`, rowX + 2, y + 18);

      if (sigUrl) {
        try {
          const img = await fetch(sigUrl)
            .then((res) => res.blob())
            .then(
              (blob) =>
                new Promise((resolve) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result);
                  reader.readAsDataURL(blob);
                })
            );
          pdf.addImage(img, "JPEG", rowX + 5, y + 20, 40, 15);
        } catch {
          pdf.text("(Signature missing)", rowX + 2, y + 30);
        }
      } else {
        pdf.text("(Signature missing)", rowX + 2, y + 30);
      }

      // move to next row
      if ((i + 1) % colsPerRow === 0 || i === approvals.length - 1) {
        y += cellHeight + 5;
      }
    }

    // ---------- SAVE ----------
    const title = doc.template?.title || "document";
    const filename = `${title.replace(/\s+/g, "_")}.pdf`;
    pdf.save(filename);
  } catch (err) {
    console.error(err);
    alert("Failed to generate PDF: " + (err?.message || err));
  }
};



  const handleDelete = (doc) => {
    if (
      !confirm(
        "Are you sure you want to delete this document? This action cannot be undone."
      )
    )
      return;
    fetch(`http://localhost:8000/api/form-requests/${doc.form_id}/`, {
      method: "DELETE",
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete");
        // remove from UI
        setDocuments((prev) => prev.filter((d) => d.form_id !== doc.form_id));
      })
      .catch((err) => alert(err.message || "Delete failed"));
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;
  // if (error) {
  //   return <div className="text-center py-12 text-red-600">Error: {error}</div>;
  // }

  // show friendly message when backend returned an empty list
  if (!documents || documents.length === 0) {
    return (
      <div className="text-center py-12 text-black">
        No documents are generated.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Documents</h1>

      <div className="space-y-4">
        {documents.map((doc) => (
          <div
            key={doc.form_id}
            className="bg-white border rounded-lg shadow p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {doc.template?.title || doc.template_title || "Untitled"}
              </h3>
              <p className="text-sm text-gray-500">Status: {doc.status}</p>

              <div className="mt-6">
                <div className="flex items-center gap-2 overflow-x-auto">
                  {(doc.staff_approvals || []).map((a, idx) => (
                    <div
                      key={a.staff_id || idx}
                      className="flex flex-col items-center min-w-[72px]"
                    >
                      <div className="flex items-center">
                        <span
                          className={`inline-block w-4 h-4 rounded-full ${dotForStatus(
                            a.status
                          )}`}
                        />
                        {/* draw line except after last */}
                        {idx < doc.staff_approvals.length - 1 && (
                          <span className="inline-block h-0.5 bg-gray-300 w-6 mx-2" />
                        )}
                      </div>
                      <div className="text-xs text-center mt-2 text-gray-700">
                        {a.staff?.name || a.staff_name || `Staff ${idx + 1}`}
                        <div className="text-[11px] text-gray-500">
                          {a.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {allApproved(doc) && (
                <button
                  onClick={() => handleDownload(doc)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Download
                </button>
              )}
              <button
                onClick={() => handleDelete(doc)}
                className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                title="Delete document"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
