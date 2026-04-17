"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type AttendanceStatus =
  | "present"
  | "absent_unexcused"
  | "absent_excused"
  | "holiday";

type StudentInfo = {
  id: string;
  full_name: string;
  gender: string;
};

type CourseInfo = {
  name: string;
};

type AttendanceRow = {
  id: string;
  status: AttendanceStatus;
  note: string | null;
  students: StudentInfo | null;
};

type AttendanceQueryRow = {
  id: string;
  status: AttendanceStatus;
  note: string | null;
  students: StudentInfo[] | null;
};

type SessionInfo = {
  id: string;
  session_date: string;
  topic: string | null;
  note: string | null;
  courses: CourseInfo | null;
};

type SessionQueryInfo = {
  id: string;
  session_date: string;
  topic: string | null;
  note: string | null;
  courses: CourseInfo[] | null;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("vi-VN");
}

export default function AttendanceDetailPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const supabase = createClient();

  const [session, setSession] = useState<SessionInfo | null>(null);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingIds, setSavingIds] = useState<string[]>([]);

  const fetchData = async () => {
    setLoading(true);

    const [
      { data: sessionData, error: sessionError },
      { data: rowsData, error: rowsError },
    ] = await Promise.all([
      supabase
        .from("sessions")
        .select(
          `
            id,
            session_date,
            topic,
            note,
            courses (
              name
            )
          `
        )
        .eq("id", sessionId)
        .single(),
      supabase
        .from("attendance")
        .select(
          `
            id,
            status,
            note,
            students (
              id,
              full_name,
              gender
            )
          `
        )
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true }),
    ]);

    if (sessionError) console.error(sessionError);
    if (rowsError) console.error(rowsError);

    const normalizedSession: SessionInfo | null = sessionData
      ? {
          id: (sessionData as SessionQueryInfo).id,
          session_date: (sessionData as SessionQueryInfo).session_date,
          topic: (sessionData as SessionQueryInfo).topic,
          note: (sessionData as SessionQueryInfo).note,
          courses: (sessionData as SessionQueryInfo).courses?.[0] ?? null,
        }
      : null;

    const normalizedRows: AttendanceRow[] = (
      (rowsData as AttendanceQueryRow[]) || []
    ).map((row) => ({
      id: row.id,
      status: row.status,
      note: row.note,
      students: row.students?.[0] ?? null,
    }));

    setSession(normalizedSession);
    setRows(normalizedRows);
    setLoading(false);
  };

  useEffect(() => {
    if (!sessionId) return;
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const counts = useMemo(() => {
    return {
      present: rows.filter((r) => r.status === "present").length,
      absent_unexcused: rows.filter((r) => r.status === "absent_unexcused")
        .length,
      absent_excused: rows.filter((r) => r.status === "absent_excused").length,
      holiday: rows.filter((r) => r.status === "holiday").length,
    };
  }, [rows]);

  const updateStatus = async (
    attendanceId: string,
    status: AttendanceRow["status"]
  ) => {
    setSavingIds((prev) => [...prev, attendanceId]);

    const { error } = await supabase
      .from("attendance")
      .update({ status })
      .eq("id", attendanceId);

    setSavingIds((prev) => prev.filter((id) => id !== attendanceId));

    if (error) {
      console.error(error);
      alert("Cập nhật điểm danh thất bại.");
      return;
    }

    setRows((prev) =>
      prev.map((row) => (row.id === attendanceId ? { ...row, status } : row))
    );
  };

  return (
    <AdminShell
      title="Điểm Danh Buổi Học"
      subtitle={
        session
          ? `${session.courses?.name || "—"} · ${formatDate(session.session_date)}`
          : "Đang tải thông tin buổi học..."
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <CountCard title="Có mặt" value={counts.present} color="text-[#16a34a]" />
        <CountCard
          title="Vắng không phép"
          value={counts.absent_unexcused}
          color="text-[#dc2626]"
        />
        <CountCard
          title="Vắng có phép"
          value={counts.absent_excused}
          color="text-[#ea580c]"
        />
        <CountCard title="Nghỉ lễ" value={counts.holiday} color="text-[#6b7280]" />
      </div>

      <div className="mt-4 rounded-xl border border-[#e6e8ef] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {loading ? (
          <div className="py-6 text-sm text-[#7b8190]">Đang tải dữ liệu...</div>
        ) : rows.length === 0 ? (
          <div className="py-6 text-sm text-[#7b8190]">Chưa có dữ liệu điểm danh.</div>
        ) : (
          <div className="space-y-3">
            {rows.map((row, index) => {
              const saving = savingIds.includes(row.id);

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-[#eef0f5] bg-[#fafbff] p-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="text-[14px] font-semibold text-[#111827]">
                        {index + 1}. {row.students?.full_name || "—"}
                      </div>
                      <div className="mt-1 text-[12px] text-[#7b8190]">
                        {row.students?.gender || "—"}
                      </div>
                      {row.note ? (
                        <div className="mt-1 text-[12px] text-[#9aa1b2]">
                          {row.note}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <StatusButton
                        active={row.status === "present"}
                        label="Có mặt"
                        color="green"
                        onClick={() => updateStatus(row.id, "present")}
                      />
                      <StatusButton
                        active={row.status === "absent_unexcused"}
                        label="Vắng KP"
                        color="red"
                        onClick={() => updateStatus(row.id, "absent_unexcused")}
                      />
                      <StatusButton
                        active={row.status === "absent_excused"}
                        label="Vắng CP"
                        color="orange"
                        onClick={() => updateStatus(row.id, "absent_excused")}
                      />
                      <StatusButton
                        active={row.status === "holiday"}
                        label="Nghỉ lễ"
                        color="gray"
                        onClick={() => updateStatus(row.id, "holiday")}
                      />
                    </div>
                  </div>

                  {saving ? (
                    <div className="mt-2 text-[12px] text-[#7b8190]">Đang lưu...</div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

function CountCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-[#e6e8ef] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="text-[12px] text-[#7b8190]">{title}</div>
      <div className={`mt-2 text-[28px] font-extrabold ${color}`}>{value}</div>
    </div>
  );
}

function StatusButton({
  active,
  label,
  color,
  onClick,
}: {
  active: boolean;
  label: string;
  color: "green" | "red" | "orange" | "gray";
  onClick: () => void;
}) {
  const colorClass =
    color === "green"
      ? active
        ? "bg-[#16a34a] text-white"
        : "bg-[#ecfdf3] text-[#16a34a]"
      : color === "red"
      ? active
        ? "bg-[#dc2626] text-white"
        : "bg-[#fef2f2] text-[#dc2626]"
      : color === "orange"
      ? active
        ? "bg-[#ea580c] text-white"
        : "bg-[#fff7ed] text-[#ea580c]"
      : active
      ? "bg-[#6b7280] text-white"
      : "bg-[#f3f4f6] text-[#6b7280]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-2 text-[12px] font-semibold transition ${colorClass}`}
    >
      {label}
    </button>
  );
}