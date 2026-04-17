"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  Home,
  LayoutDashboard,
  NotebookPen,
  Users,
  Wallet,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  name: string;
  description: string | null;
  fee_per_session: number;
};

type StudentCountRow = {
  course_id: string | null;
};

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Học Sinh", icon: Users, href: "/students" },
  { label: "Khóa Học", icon: BookOpen, href: "/courses" },
  { label: "Điểm Danh", icon: CalendarCheck, href: "/attendance" },
  { label: "Học Phí", icon: Wallet, href: "/tuition" },
  { label: "Nhật Ký Giảng Dạy", icon: NotebookPen, href: "/teaching-log", tag: "Sắp có" },
];

function formatMoney(value: number) {
  return `${value.toLocaleString("vi-VN")}đ`;
}

export default function CoursesPage() {
  const pathname = usePathname();
  const [courses, setCourses] = useState<Course[]>([]);
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();

      const [{ data: coursesData, error: coursesError }, { data: studentsData, error: studentsError }] =
        await Promise.all([
          supabase.from("courses").select("*").order("created_at", { ascending: true }),
          supabase.from("students").select("course_id").eq("status", "Đang học"),
        ]);

      if (coursesError) console.error(coursesError);
      if (studentsError) console.error(studentsError);

      setCourses((coursesData as Course[]) || []);

      const counts: Record<string, number> = {};
      ((studentsData as StudentCountRow[]) || []).forEach((item) => {
        if (!item.course_id) return;
        counts[item.course_id] = (counts[item.course_id] || 0) + 1;
      });

      setStudentCounts(counts);
      setLoading(false);
    };

    fetchData();
  }, []);

  const courseCards = useMemo(() => {
    return courses.map((course) => ({
      ...course,
      students: studentCounts[course.id] || 0,
    }));
  }, [courses, studentCounts]);

  return (
    <main className="min-h-screen bg-[#f6f7fb] p-0">
      <div className="flex min-h-screen">
        <aside className="hidden w-[162px] flex-col bg-[#03143b] text-white lg:flex">
          <div className="px-5 pb-4 pt-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff6b2d] text-xs font-extrabold">
                MB
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-bold tracking-wide">MARK BASEMENT</div>
                <div className="text-[10px] font-medium uppercase text-white/60">ADMIN</div>
              </div>
            </div>
          </div>

          <nav className="px-3">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] transition ${
                      pathname === item.href
                        ? "bg-[#112a66] text-white"
                        : "text-white/80 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.tag ? (
                      <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-white/70">
                        {item.tag}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mt-auto border-t border-white/10 px-4 py-4">
            <button className="flex items-center gap-2 text-[13px] text-white/70 transition hover:text-white">
              <Home className="h-4 w-4" />
              <span>Về Trang Chủ</span>
            </button>
          </div>
        </aside>

        <section className="flex-1 px-6 py-4 md:px-8 xl:px-10">
          <div className="mx-auto max-w-[960px]">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-[22px] font-extrabold tracking-tight text-[#111827]">
                  Khóa Học
                </h1>
                <p className="mt-1 text-[12px] text-[#7b8190]">
                  {courses.length} khóa học
                </p>
              </div>

              <button className="inline-flex items-center gap-2 rounded-md bg-[#083b9a] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#0a45b2]">
                <Plus className="h-4 w-4" />
                Thêm Khóa Học
              </button>
            </div>

            {loading ? (
              <div className="text-sm text-[#7b8190]">Đang tải dữ liệu...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {courseCards.map((course) => (
                  <div
                    key={course.id}
                    className="rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f5fb]">
                          <BookOpen className="h-4 w-4 text-[#4f6db8]" />
                        </div>
                        <div>
                          <div className="text-[14px] font-bold text-[#111827]">{course.name}</div>
                          <div className="mt-1 max-w-[280px] text-[12px] leading-5 text-[#7b8190]">
                            {course.description || "Chưa có mô tả"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-[#6b7280]">
                        <Pencil className="h-4 w-4 cursor-pointer" />
                        <Trash2 className="h-4 w-4 cursor-pointer text-[#ef4444]" />
                      </div>
                    </div>

                    <div className="mt-4 text-[17px] font-extrabold text-[#083b9a]">
                      {formatMoney(course.fee_per_session)}
                    </div>

                    <div className="mt-4 flex justify-end">
                      <span className="rounded-full bg-[#f3f4f6] px-2 py-1 text-[11px] text-[#6b7280]">
                        {course.students} học sinh
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}