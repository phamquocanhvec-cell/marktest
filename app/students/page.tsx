"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  full_name: string;
  gender: string;
  date_of_birth: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  status: string;
  note: string | null;
  course_id: string | null;
};

type Course = {
  id: string;
  name: string;
  fee_per_session: number;
};

function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("vi-VN");
}

function formatMoney(value: number) {
  return value.toLocaleString("vi-VN");
}

export default function StudentsPage() {
  const supabase = createClient();

  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [openModal, setOpenModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("Nữ");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [courseId, setCourseId] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [note, setNote] = useState("");

  const fetchData = async () => {
    setLoading(true);

    const [{ data: studentsData, error: studentsError }, { data: coursesData, error: coursesError }] =
      await Promise.all([
        supabase
          .from("students")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("courses")
          .select("id, name, fee_per_session")
          .order("created_at", { ascending: true }),
      ]);

    if (studentsError) {
      console.error("Lỗi lấy students:", studentsError);
    }
    if (coursesError) {
      console.error("Lỗi lấy courses:", coursesError);
    }

    const studentList = (studentsData as Student[]) || [];
    const courseList = (coursesData as Course[]) || [];

    setStudents(studentList);
    setCourses(courseList);

    if (!courseId && courseList.length > 0) {
      setCourseId(courseList[0].id);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const courseMap = useMemo(() => {
    return Object.fromEntries(courses.map((course) => [course.id, course]));
  }, [courses]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const courseName = student.course_id ? courseMap[student.course_id]?.name || "" : "";
      const matchesSearch =
        student.full_name.toLowerCase().includes(search.toLowerCase()) ||
        courseName.toLowerCase().includes(search.toLowerCase()) ||
        (student.parent_phone || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : student.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter, courseMap]);

  const resetForm = () => {
    setFullName("");
    setGender("Nữ");
    setDateOfBirth("");
    setParentName("");
    setParentPhone("");
    setNote("");
    if (courses.length > 0) setCourseId(courses[0].id);
  };

  const handleAddStudent = async () => {
    if (!fullName.trim()) {
      alert("Vui lòng nhập họ và tên.");
      return;
    }

    setSaving(true);

    const payload = {
      full_name: fullName.trim(),
      gender,
      date_of_birth: dateOfBirth || null,
      parent_name: parentName.trim() || null,
      parent_phone: parentPhone.trim() || null,
      status: "Đang học",
      course_id: courseId || null,
      note: note.trim() || null,
    };

    const { error } = await supabase.from("students").insert(payload);

    setSaving(false);

    if (error) {
      console.error("Lỗi thêm học sinh:", error);
      alert("Thêm học sinh thất bại.");
      return;
    }

    setOpenModal(false);
    resetForm();
    await fetchData();
  };

  return (
    <>
      <AdminShell
        title="Danh Sách Học Sinh"
        subtitle={`${students.length} học sinh tổng cộng`}
        action={
          <button
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-2 rounded-md bg-[#083b9a] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#0a45b2]"
          >
            <Plus className="h-4 w-4" />
            Thêm Học Sinh
          </button>
        }
      >
        <div className="rounded-xl border border-[#e6e8ef] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="mb-4 flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98a0b3]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, khóa học, SĐT..."
                className="h-10 w-full rounded-md border border-[#dfe3ec] bg-white pl-9 pr-3 text-[13px] outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-[#dfe3ec] bg-white px-3 text-[13px] text-[#4b5563] outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="Đang học">Đang học</option>
              <option value="Bảo lưu">Bảo lưu</option>
              <option value="Đã nghỉ">Đã nghỉ</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#eef0f5]">
            <table className="min-w-full border-collapse">
              <thead className="bg-[#f8f9fc]">
                <tr className="text-left text-[12px] text-[#7b8190]">
                  <th className="px-4 py-3 font-semibold">STT</th>
                  <th className="px-4 py-3 font-semibold">HỌ VÀ TÊN</th>
                  <th className="px-4 py-3 font-semibold">NGÀY SINH</th>
                  <th className="px-4 py-3 font-semibold">GT</th>
                  <th className="px-4 py-3 font-semibold">KHÓA HỌC</th>
                  <th className="px-4 py-3 font-semibold">HỌC PHÍ/BUỔI</th>
                  <th className="px-4 py-3 font-semibold">PHỤ HUYNH</th>
                  <th className="px-4 py-3 font-semibold">TRẠNG THÁI</th>
                  <th className="px-4 py-3 font-semibold"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-sm text-[#7b8190]">
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-sm text-[#7b8190]">
                      Chưa có học sinh nào.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student, index) => {
                    const course = student.course_id ? courseMap[student.course_id] : null;

                    return (
                      <tr
                        key={student.id}
                        className="border-t border-[#eef0f5] text-[14px] text-[#111827]"
                      >
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3 font-medium">{student.full_name}</td>
                        <td className="px-4 py-3">{formatDate(student.date_of_birth)}</td>
                        <td className="px-4 py-3">{student.gender}</td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-[#edf2ff] px-2 py-1 text-[12px] text-[#4f6db8]">
                            {course?.name || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {course ? formatMoney(course.fee_per_session) : "—"}
                        </td>
                        <td className="px-4 py-3">{student.parent_name || "—"}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#ecfdf3] px-2 py-1 text-[12px] font-semibold text-[#16a34a]">
                            {student.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 text-[#6b7280]">
                            <Pencil className="h-4 w-4 cursor-pointer" />
                            <Trash2 className="h-4 w-4 cursor-pointer text-[#ef4444]" />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </AdminShell>

      {openModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#111827]">Thêm Học Sinh</h3>
                <p className="mt-1 text-sm text-[#6b7280]">
                  Nhập thông tin cơ bản để tạo học sinh mới
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded p-1 hover:bg-[#f3f4f6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Họ và tên
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Nhập họ tên học sinh"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Giới tính
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                >
                  <option value="Nữ">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Ngày sinh
                </label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Khóa học
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Tên phụ huynh
                </label>
                <input
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Ví dụ: Chị Lan"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  SĐT phụ huynh
                </label>
                <input
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Ví dụ: 09..."
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-[#111827]">
                Ghi chú
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                className="w-full rounded-md border border-[#dfe3ec] px-3 py-3 text-[14px] outline-none"
                placeholder="Ghi chú thêm..."
              />
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-md border border-[#dfe3ec] px-4 py-2 text-sm font-medium text-[#374151]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleAddStudent}
                disabled={saving}
                className="rounded-md bg-[#083b9a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a45b2] disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Lưu học sinh"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}