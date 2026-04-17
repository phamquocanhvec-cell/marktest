"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  name: string;
};

type StudentForm = {
  full_name: string;
  gender: string;
  date_of_birth: string;
  parent_name: string;
  status: string;
  note: string;
  course_id: string;
};

type StudentQueryRow = {
  id: string;
  full_name: string;
  gender: string;
  date_of_birth: string | null;
  parent_name: string | null;
  status: string;
  note: string | null;
  course_id: string | null;
};

export default function EditStudentPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const studentId = params.id as string;

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<StudentForm>({
    full_name: "",
    gender: "Nam",
    date_of_birth: "",
    parent_name: "",
    status: "Đang học",
    note: "",
    course_id: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const [{ data: studentData, error: studentError }, { data: coursesData, error: coursesError }] =
        await Promise.all([
          supabase
            .from("students")
            .select(`
              id,
              full_name,
              gender,
              date_of_birth,
              parent_name,
              status,
              note,
              course_id
            `)
            .eq("id", studentId)
            .single(),
          supabase.from("courses").select("id, name").order("created_at", { ascending: true }),
        ]);

      if (studentError) {
        console.error("Lỗi lấy student:", studentError);
        alert("Không lấy được thông tin học sinh.");
        setLoading(false);
        return;
      }

      if (coursesError) {
        console.error("Lỗi lấy courses:", coursesError);
      }

      const student = studentData as StudentQueryRow;
      setCourses(coursesData || []);

      setForm({
        full_name: student.full_name || "",
        gender: student.gender || "Nam",
        date_of_birth: student.date_of_birth || "",
        parent_name: student.parent_name || "",
        status: student.status || "Đang học",
        note: student.note || "",
        course_id: student.course_id || "",
      });

      setLoading(false);
    };

    if (studentId) fetchData();
  }, [studentId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.full_name.trim()) {
      alert("Vui lòng nhập họ và tên.");
      return;
    }

    setSaving(true);

    const payload = {
      full_name: form.full_name.trim(),
      gender: form.gender,
      date_of_birth: form.date_of_birth || null,
      parent_name: form.parent_name.trim() || null,
      status: form.status,
      note: form.note.trim() || null,
      course_id: form.course_id || null,
    };

    const { error } = await supabase.from("students").update(payload).eq("id", studentId);

    setSaving(false);

    if (error) {
      console.error("Lỗi cập nhật học sinh:", error);
      alert("Cập nhật học sinh thất bại.");
      return;
    }

    alert("Cập nhật học sinh thành công.");
    router.push("/students");
    router.refresh();
  };

  return (
    <AdminShell
      title="Sửa Học Sinh"
      subtitle="Cập nhật thông tin học sinh"
      action={
        <Link
          href="/students"
          className="inline-flex items-center rounded-md border border-[#dfe3ec] bg-white px-4 py-2 text-[12px] font-semibold text-[#374151] transition hover:bg-[#f9fafb]"
        >
          Quay lại
        </Link>
      }
    >
      <div className="max-w-3xl rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {loading ? (
          <div className="text-sm text-[#7b8190]">Đang tải dữ liệu...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Họ và tên
                </label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Nhập họ và tên"
                />
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Giới tính
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                >
                  <option>Nam</option>
                  <option>Nữ</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Ngày sinh
                </label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={form.date_of_birth}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Phụ huynh
                </label>
                <input
                  name="parent_name"
                  value={form.parent_name}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Tên phụ huynh"
                />
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Khóa học
                </label>
                <select
                  name="course_id"
                  value={form.course_id}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                >
                  <option value="">Chọn khóa học</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-semibold text-[#374151]">
                  Trạng thái
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                >
                  <option>Đang học</option>
                  <option>Bảo lưu</option>
                  <option>Đã nghỉ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[13px] font-semibold text-[#374151]">Ghi chú</label>
              <textarea
                name="note"
                value={form.note}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-md border border-[#dfe3ec] px-3 py-3 text-[14px] outline-none"
                placeholder="Nhập ghi chú"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center rounded-md bg-[#083b9a] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#0a45b2] disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>

              <Link
                href="/students"
                className="inline-flex items-center rounded-md border border-[#dfe3ec] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#374151] transition hover:bg-[#f9fafb]"
              >
                Hủy
              </Link>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}