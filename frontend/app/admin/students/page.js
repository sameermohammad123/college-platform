"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "../../../lib/api";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  Search,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  rollNumber: "",
  section: "",
  department: "",
  semester: "",
  hallTicketUrl: "",
  attendance: "[]",
  results: "[]",
};
const pretty = (value) => JSON.stringify(value || [], null, 2);

export default function AdminStudentsPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState("");
  const [editForm, setEditForm] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const headers = useMemo(
    () => ({ Authorization: "Bearer " + token }),
    [token],
  );

  const load = useCallback(
    async (authToken) => {
      try {
        const result = await apiRequest("/portal/students", {
          headers: { Authorization: "Bearer " + authToken },
        });
        setItems(result.items || []);
        setError("");
      } catch (e) {
        setError(e.message || "Unable to load students.");
        if (/authentication|permission|token/i.test(e.message || ""))
          router.replace("/admin/login");
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    const stored = localStorage.getItem("jits_admin_token");
    if (!stored) {
      router.replace("/admin/login");
      return;
    }
    let currentRole = "";
    try {
      currentRole =
        JSON.parse(localStorage.getItem("jits_admin_user") || "{}").role || "";
    } catch {}
    if (!["super_admin", "editor"].includes(currentRole)) {
      router.replace("/admin");
      return;
    }
    setRole(currentRole);
    setToken(stored);
    load(stored);
  }, [load, router]);

  function beginEdit(student) {
    setEditing(student._id);
    setEditForm({
      name: student.name || "",
      email: student.email || "",
      mobile: student.mobile || "",
      rollNumber: student.rollNumber || "",
      section: student.section || "",
      department: student.department || "",
      semester: student.semester || "",
      hallTicketUrl: student.hallTicketUrl || "",
      active: student.active !== false,
      attendance: pretty(student.attendance),
      results: pretty(student.results),
      password: "",
    });
    setError("");
    setNotice("");
  }

  async function createStudent(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const attendance = JSON.parse(form.attendance || "[]");
      const results = JSON.parse(form.results || "[]");
      if (!Array.isArray(attendance) || !Array.isArray(results))
        throw new Error("Attendance and results must be JSON arrays.");
      await apiRequest("/portal/students", {
        method: "POST",
        headers,
        body: JSON.stringify({ ...form, attendance, results }),
      });
      setForm(emptyForm);
      setNotice("Student account created successfully.");
      await load(token);
    } catch (e) {
      setError(e.message || "Could not create student.");
    } finally {
      setSaving(false);
    }
  }

  async function saveStudent(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const attendance = JSON.parse(editForm.attendance || "[]");
      const results = JSON.parse(editForm.results || "[]");
      if (!Array.isArray(attendance) || !Array.isArray(results))
        throw new Error("Attendance and results must be JSON arrays.");
      const patch = { ...editForm, attendance, results };
      if (!patch.password) delete patch.password;
      await apiRequest("/portal/students/" + editing, {
        method: "PATCH",
        headers,
        body: JSON.stringify(patch),
      });
      setEditing("");
      setNotice("Student details and academic data published.");
      await load(token);
    } catch (e) {
      setError(e.message || "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(student) {
    setError("");
    setNotice("");
    try {
      await apiRequest("/portal/students/" + student._id, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ active: student.active === false }),
      });
      setNotice(
        student.active === false
          ? "Student account activated."
          : "Student account deactivated.",
      );
      await load(token);
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteStudent(student) {
    if (role !== "super_admin") return;
    if (
      !window.confirm(
        "Permanently delete " + student.name + "'s student account?",
      )
    )
      return;
    setError("");
    setNotice("");
    try {
      await apiRequest("/portal/students/" + student._id, {
        method: "DELETE",
        headers,
      });
      setNotice("Student account deleted.");
      await load(token);
    } catch (e) {
      setError(e.message);
    }
  }

  const visible = items.filter((student) =>
    [student.name, student.email, student.rollNumber, student.department]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const field = (
    label,
    key,
    value,
    onChange,
    type = "text",
    required = false,
  ) => (
    <label className="block text-xs font-semibold text-[#536259]">
      {label}
      <input
        required={required}
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border border-[#DDE2DA] bg-white px-3 py-3 text-sm text-[#172B23] outline-none focus:border-[#987C4E]"
      />
    </label>
  );

  return (
    <main className="min-h-screen bg-[#F4F5F0] px-4 pb-20 pt-28 text-[#172B23] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-[#65736B]"
          >
            <ArrowLeft size={16} /> Back to Admin Studio
          </Link>
          <button
            onClick={() => load(token)}
            className="inline-flex items-center gap-2 border bg-white px-4 py-2.5 text-xs font-semibold"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        <div className="mt-8">
          <p className="text-xs font-bold tracking-[.2em] text-[#987C4E]">
            JITS · STUDENT SERVICES
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl">Student management</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68746D]">
            Create student accounts, update profiles, publish attendance and
            semester results, and share hall-ticket links.
          </p>
        </div>
        {error && (
          <p role="alert" className="mt-6 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="mt-6 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            {notice}
          </p>
        )}

        <section className="mt-8 border border-[#E2E6DE] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <Plus className="text-[#987C4E]" />
            <div>
              <h2 className="text-xl">Create student account</h2>
              <p className="mt-1 text-xs text-[#68746D]">
                Password must contain at least 8 characters.
              </p>
            </div>
          </div>
          <form
            onSubmit={createStudent}
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {field(
              "Student name",
              "name",
              form.name,
              (v) => setForm((p) => ({ ...p, name: v })),
              "text",
              true,
            )}
            {field(
              "Email address",
              "email",
              form.email,
              (v) => setForm((p) => ({ ...p, email: v })),
              "email",
              true,
            )}
            {field(
              "Mobile number",
              "mobile",
              form.mobile,
              (v) => setForm((p) => ({ ...p, mobile: v })),
              "tel",
              true,
            )}
            {field(
              "Initial password",
              "password",
              form.password,
              (v) => setForm((p) => ({ ...p, password: v })),
              "password",
              true,
            )}
            {field("Roll number", "rollNumber", form.rollNumber, (v) =>
              setForm((p) => ({ ...p, rollNumber: v })),
            )}
            {field("Section", "section", form.section, (v) =>
              setForm((p) => ({ ...p, section: v })),
            )}
            {field("Department", "department", form.department, (v) =>
              setForm((p) => ({ ...p, department: v })),
            )}
            {field("Semester", "semester", form.semester, (v) =>
              setForm((p) => ({ ...p, semester: v })),
            )}
            {field(
              "Hall-ticket URL",
              "hallTicketUrl",
              form.hallTicketUrl,
              (v) => setForm((p) => ({ ...p, hallTicketUrl: v })),
              "url",
            )}
            <div className="sm:col-span-2 lg:col-span-3 grid gap-4 md:grid-cols-2">
              <label className="text-xs font-semibold text-[#536259]">
                Initial attendance JSON{" "}
                <textarea
                  rows={4}
                  value={form.attendance}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, attendance: e.target.value }))
                  }
                  className="mt-2 w-full border border-[#DDE2DA] p-3 font-mono text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#536259]">
                Initial results JSON{" "}
                <textarea
                  rows={4}
                  value={form.results}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, results: e.target.value }))
                  }
                  className="mt-2 w-full border border-[#DDE2DA] p-3 font-mono text-xs"
                />
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <button
                disabled={saving}
                className="bg-[#17372D] px-6 py-3 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? "Creating…" : "Create student"}
              </button>
            </div>
          </form>
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl">Registered students</h2>
              <p className="mt-1 text-xs text-[#68746D]">
                {items.length} student account(s)
              </p>
            </div>
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-3.5 text-[#879188]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, roll number, department…"
                className="w-full border bg-white py-3 pl-9 pr-3 text-sm"
              />
            </div>
          </div>
          {loading ? (
            <p className="mt-8 text-sm text-[#68746D]">Loading students…</p>
          ) : visible.length === 0 ? (
            <div className="mt-5 border bg-white p-10 text-center text-sm text-[#68746D]">
              No students found.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {visible.map((student) => (
                <article
                  key={student._id}
                  className="border border-[#E2E6DE] bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="grid size-11 place-items-center rounded-full bg-[#F1F2EC]">
                        <UserRound className="text-[#987C4E]" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{student.name}</h3>
                        <p className="mt-1 text-xs text-[#68746D]">
                          {student.rollNumber || "No roll number"} ·{" "}
                          {student.department || "Department not set"} ·{" "}
                          {student.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={
                          "px-3 py-1 text-[10px] font-bold uppercase " +
                          (student.active === false
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700")
                        }
                      >
                        {student.active === false ? "Inactive" : "Active"}
                      </span>
                      <button
                        onClick={() => beginEdit(student)}
                        className="border px-3 py-2 text-xs font-semibold"
                      >
                        Edit / Publish
                      </button>
                      <button
                        onClick={() => toggleActive(student)}
                        className="border px-3 py-2 text-xs font-semibold"
                      >
                        {student.active === false ? "Activate" : "Deactivate"}
                      </button>
                      {role === "super_admin" && (
                        <button
                          onClick={() => deleteStudent(student)}
                          aria-label={"Delete " + student.name}
                          className="border border-red-200 p-2 text-red-700"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                  {editing === student._id && (
                    <form
                      onSubmit={saveStudent}
                      className="mt-6 border-t border-[#E6E9E2] pt-5"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">
                          Edit profile & publish academic data
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditing("")}
                          className="p-2 text-[#68746D]"
                        >
                          <X size={17} />
                        </button>
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {field(
                          "Student name",
                          "name",
                          editForm.name,
                          (v) => setEditForm((p) => ({ ...p, name: v })),
                          "text",
                          true,
                        )}
                        {field(
                          "Email address",
                          "email",
                          editForm.email,
                          (v) => setEditForm((p) => ({ ...p, email: v })),
                          "email",
                          true,
                        )}
                        {field(
                          "Mobile number",
                          "mobile",
                          editForm.mobile,
                          (v) => setEditForm((p) => ({ ...p, mobile: v })),
                          "tel",
                          true,
                        )}
                        {field(
                          "Roll number",
                          "rollNumber",
                          editForm.rollNumber,
                          (v) => setEditForm((p) => ({ ...p, rollNumber: v })),
                        )}
                        {field("Section", "section", editForm.section, (v) =>
                          setEditForm((p) => ({ ...p, section: v })),
                        )}
                        {field(
                          "Department",
                          "department",
                          editForm.department,
                          (v) => setEditForm((p) => ({ ...p, department: v })),
                        )}
                        {field("Semester", "semester", editForm.semester, (v) =>
                          setEditForm((p) => ({ ...p, semester: v })),
                        )}
                        {field(
                          "New password (optional)",
                          "password",
                          editForm.password,
                          (v) => setEditForm((p) => ({ ...p, password: v })),
                          "password",
                        )}
                        {field(
                          "Hall-ticket URL",
                          "hallTicketUrl",
                          editForm.hallTicketUrl,
                          (v) =>
                            setEditForm((p) => ({ ...p, hallTicketUrl: v })),
                          "url",
                        )}
                        <label className="flex items-center gap-3 self-end border px-3 py-3 text-sm">
                          <input
                            type="checkbox"
                            checked={!!editForm.active}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                active: e.target.checked,
                              }))
                            }
                          />{" "}
                          Account active
                        </label>
                      </div>
                      <div className="mt-4 grid gap-4 lg:grid-cols-2">
                        <label className="text-xs font-semibold text-[#536259]">
                          Attendance JSON{" "}
                          <textarea
                            required
                            rows={7}
                            value={editForm.attendance || "[]"}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                attendance: e.target.value,
                              }))
                            }
                            className="mt-2 w-full border p-3 font-mono text-xs"
                          />
                        </label>
                        <label className="text-xs font-semibold text-[#536259]">
                          Semester results JSON{" "}
                          <textarea
                            required
                            rows={7}
                            value={editForm.results || "[]"}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                results: e.target.value,
                              }))
                            }
                            className="mt-2 w-full border p-3 font-mono text-xs"
                          />
                        </label>
                      </div>
                      <p className="mt-3 text-[11px] leading-5 text-[#68746D]">
                        Attendance format:{" "}
                        <code>
                          {'[{"subject":"JavaScript","percentage":85}]'}
                        </code>
                        . Results format:{" "}
                        <code>
                          {
                            '[{"subject":"JavaScript","internal":25,"external":65,"total":90,"grade":"A","status":"Pass"}]'
                          }
                        </code>
                        . Use valid JSON arrays.
                      </p>
                      <button
                        disabled={saving}
                        className="mt-5 inline-flex items-center gap-2 bg-[#17372D] px-5 py-3 text-xs font-bold text-white disabled:opacity-50"
                      >
                        <Save size={14} />
                        {saving
                          ? "Saving…"
                          : "Save & publish to student portal"}
                      </button>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
