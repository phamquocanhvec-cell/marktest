"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type SessionRow = {
  id: string;
  session_date: string;
  topic: string | null;
  note: string | null;
  course_id: string;
};

type Course = {
  id: string;
  name: string;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("vi-VN");
}

export default function SessionsPage() {
  const supabase = createClient();

  const [rows, setRows] = useState<SessionRow[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);

    const sessionsRes = await supabase
      .from("sessions")
      .select("*")
      .order("session_date", { ascending: false });

    const coursesRes = await supabase
      .from("courses")
      .select("id, name")
      .order("created_at", { ascending: true });

    if (sessionsRes.error) {
      console.error("sessions error:", sessionsRes.error);
    }
    if (coursesRes.error) {
      console.error("courses error:", coursesRes.error);
    }

    setRows((sessionsRes.data as SessionRow[]) || []);
    setCourses((coursesRes.data as Course[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getCourseName = (courseId: string) => {
    return courses.find((c) => c.id === courseId)?.name || "—";
  };

  return (
    <AdminShell
      title="Buổi Học"
      subtitle={`${rows.length} buổi học`}
      action={
        <Link
          href="/sessions/new"
          className="inline-flex items-center gap-2 rounded-md bg-[#083b9a] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#0a45b2]"
        >
          <Plus className="h-4 w-4" />
          Thêm Buổi Học
        </Link>
      }
    >
      <div className="rounded-xl border border-[#e6e8ef] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {loading ? (
          <div className="py-6 text-sm text-[#7b8190]">Đang tải dữ liệu...</div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f7fb]">
              <CalendarDays className="h-6 w-6 text-[#b1b8c8]" />
            </div>
            <div className="mt-4 text-[16px] font-medium text-[#374151]">
              Chưa có buổi học nào
            </div>
            <div className="mt-1 text-[13px] text-[#7b8190]">
              Bấm “Thêm Buổi Học” để tạo buổi học đầu tiên.
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <Link
                key={row.id}
                href={`/attendance/${row.id}`}
                className="flex items-center justify-between rounded-xl border border-[#eef0f5] bg-[#fafbff] p-4 transition hover:bg-white"
              >
                <div>
                  <div className="text-[14px] font-semibold text-[#111827]">
                    {getCourseName(row.course_id)}
                  </div>
                  <div className="mt-1 text-[12px] text-[#7b8190]">
                    {formatDate(row.session_date)} · {row.topic || "Chưa có chủ đề"}
                  </div>
                  {row.note ? (
                    <div className="mt-1 text-[12px] text-[#9aa1b2]">{row.note}</div>
                  ) : null}
                </div>

                <ChevronRight className="h-4 w-4 text-[#94a3b8]" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}