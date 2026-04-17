"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  name: string;
};

export default function NewSessionPage() {
  const router = useRouter();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [topic, setTopic] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id, name")
        .order("created_at", { ascending: true });

      if (error) {
        console.error(error);
        return;
      }

      const list = (data as Course[]) || [];
      setCourses(list);
      if (list.length > 0) setCourseId(list[0].id);
    };

    fetchCourses();
  }, [supabase]);

  const handleCreate = async () => {
    if (!courseId || !sessionDate) {
      alert("Vui lòng chọn khóa học và ngày học.");
      return;
    }

    setSaving(true);

    const { data, error } = await supabase
      .from("sessions")
      .insert({
        course_id: courseId,
        session_date: sessionDate,
        topic,
        note,
      })
      .select("id")
      .single();

    setSaving(false);

    if (error) {
      console.error(error);
      alert("Tạo buổi học thất bại. Có thể buổi này đã tồn tại.");
      return;
    }

    router.push(`/attendance/${data.id}`);
  };

  return (
    <AdminShell
      title="Thêm Buổi Học"
      subtitle="Khi tạo buổi học, hệ thống sẽ tự tạo attendance cho học sinh đang học trong khóa"
    >
      <div className="rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="grid gap-4 md:grid-cols-2">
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
              Ngày học
            </label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium text-[#111827]">
            Chủ đề
          </label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ví dụ: Writing Task 2, Unit 8, Speaking practice..."
            className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
          />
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
            placeholder="Ghi chú thêm cho buổi học..."
          />
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleCreate}
            disabled={saving}
            className="rounded-md bg-[#083b9a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a45b2] disabled:opacity-60"
          >
            {saving ? "Đang tạo..." : "Tạo buổi học"}
          </button>
        </div>
      </div>
    </AdminShell>
  );
}