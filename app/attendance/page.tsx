"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type SessionCourse = {
  name: string;
};

type SessionRow = {
  id: string;
  session_date: string;
  topic: string | null;
  note: string | null;
  courses: SessionCourse | null;
};

type SessionQueryRow = {
  id: string;
  session_date: string;
  topic: string | null;
  note: string | null;
  courses: SessionCourse[] | null;
};

export default function AttendancePage() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("sessions")
        .select(`
          id,
          session_date,
          topic,
          note,
          courses (
            name
          )
        `)
        .order("session_date", { ascending: false });

      if (error) {
        console.error("Lỗi lấy sessions:", error);
      } else {
        const normalized: SessionRow[] = ((data as SessionQueryRow[]) || []).map(
          (session) => ({
            id: session.id,
            session_date: session.session_date,
            topic: session.topic,
            note: session.note,
            courses: session.courses?.[0] ?? null,
          })
        );

        setSessions(normalized);
      }

      setLoading(false);
    };

    fetchSessions();
  }, []);

  return (
    <AdminShell
      title="Điểm Danh"
      subtitle={`${sessions.length} buổi học`}
      action={
        <button className="inline-flex items-center gap-2 rounded-md bg-[#083b9a] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#0a45b2]">
          <Plus className="h-4 w-4" />
          Thêm Buổi Học
        </button>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[12px] text-[#7b8190]">
        <span>✅ Có mặt</span>
        <span>❌ Vắng không phép</span>
        <span>🟨 Vắng có phép</span>
        <span>🅽 Nghỉ lễ</span>
      </div>

      <div className="rounded-xl border border-dashed border-[#d7ddea] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {loading ? (
          <div className="text-sm text-[#7b8190]">Đang tải dữ liệu...</div>
        ) : sessions.length === 0 ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f7fb]">
              <CalendarDays className="h-6 w-6 text-[#b1b8c8]" />
            </div>
            <div className="mt-4 text-[16px] font-medium text-[#374151]">
              Chưa có buổi học nào
            </div>
            <div className="mt-1 text-[13px] text-[#7b8190]">
              Nhấn “Thêm Buổi Học” để ghi lại buổi học đầu tiên.
            </div>
          </>
        ) : (
          <div className="space-y-3 text-left">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="rounded-xl border border-[#eef0f5] bg-[#fafbff] p-4"
              >
                <div className="text-[14px] font-semibold text-[#111827]">
                  {session.courses?.name || "—"}
                </div>
                <div className="mt-1 text-[12px] text-[#7b8190]">
                  {new Date(session.session_date).toLocaleDateString("vi-VN")} ·{" "}
                  {session.topic || "Chưa có chủ đề"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}