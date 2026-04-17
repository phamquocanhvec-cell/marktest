"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  UserRound,
  Users,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  Home,
  SquarePen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  name: string;
  description: string | null;
  fee_per_session: number;
  created_at?: string;
};

type Student = {
  id: string;
  full_name: string;
  gender: string;
  date_of_birth: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  status: string;
  course_id: string | null;
  note: string | null;
  created_at?: string;
};

type CourseStat = Course & {
  students: number;
};

type MenuItem = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  tag?: string;
};

const menuItems: MenuItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Học Sinh", icon: Users, href: "/students" },
  { label: "Khóa Học", icon: BookOpen, href: "/courses" },
  { label: "Buổi Học", icon: CalendarCheck, href: "/sessions" },
  { label: "Học Phí", icon: Wallet, href: "/tuition" },
  { label: "Nhật Ký Giảng Dạy", icon: NotebookPen, href: "/teaching-log", tag: "Sắp có" },
];

function formatVND(value: number) {
  return `${value.toLocaleString("vi-VN")}đ/buổi`;
}

export default function HomePage() {
  const pathname = usePathname();
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const supabase = createClient();

      const [coursesRes, studentsRes] = await Promise.all([
        supabase.from("courses").select("*").order("created_at", { ascending: true }),
        supabase.from("students").select("*").order("created_at", { ascending: false }),
      ]);

      if (coursesRes.error) {
        console.error("Lỗi lấy courses:", coursesRes.error);
      } else {
        setCourses((coursesRes.data as Course[]) || []);
      }

      if (studentsRes.error) {
        console.error("Lỗi lấy students:", studentsRes.error);
      } else {
        setStudents((studentsRes.data as Student[]) || []);
      }

      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.status === "Đang học").length;
  const pausedStudents = students.filter((s) => s.status === "Bảo lưu").length;
  const droppedStudents = students.filter((s) => s.status === "Đã nghỉ").length;

  const maleCount = students.filter((s) => s.gender === "Nam").length;
  const femaleCount = students.filter((s) => s.gender === "Nữ").length;

  const courseStats: CourseStat[] = useMemo(() => {
    return courses.map((course) => ({
      ...course,
      students: students.filter(
        (student) => student.course_id === course.id && student.status === "Đang học"
      ).length,
    }));
  }, [courses, students]);

  const latestStudents = useMemo(() => {
    return students.slice(0, 5).map((student) => {
      const course = courses.find((c) => c.id === student.course_id);
      return {
        id: student.id,
        name: student.full_name,
        course: course?.name || "—",
        gender: student.gender,
      };
    });
  }, [students, courses]);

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
                <div className="text-[10px] font-medium uppercase text-white/60">
                  ADMIN
                </div>
              </div>
            </div>
          </div>

          <nav className="px-3">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] transition ${
                      isActive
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
            <Link
              href="/"
              className="flex items-center gap-2 text-[13px] text-white/70 transition hover:text-white"
            >
              <Home className="h-4 w-4" />
              <span>Về Trang Chủ</span>
            </Link>
          </div>
        </aside>

        <section className="flex-1 px-6 py-4 md:px-8 xl:px-10">
          <div className="mx-auto max-w-[960px]">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h1 className="text-[22px] font-extrabold tracking-tight text-[#111827]">
                  Dashboard
                </h1>
                <p className="mt-1 text-[12px] text-[#7b8190]">
                  Dữ liệu đang lấy trực tiếp từ Supabase
                </p>
              </div>

              <Link
                href="/students"
                className="inline-flex items-center gap-2 rounded-md bg-[#083b9a] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#0a45b2]"
              >
                <Users className="h-4 w-4" />
                Quản Lý Học Sinh
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Tổng Học Viên"
                value={totalStudents}
                icon={<Users className="h-4 w-4 text-white" />}
                iconBg="bg-[#0b49b5]"
                subText=""
              />
              <StatCard
                title="Đang Học"
                value={activeStudents}
                icon={<UserRound className="h-4 w-4 text-white" />}
                iconBg="bg-[#16a34a]"
                subText={totalStudents ? `${Math.round((activeStudents / totalStudents) * 100)}% tổng số` : ""}
              />
              <StatCard
                title="Bảo Lưu"
                value={pausedStudents}
                icon={<ArrowUpRight className="h-4 w-4 text-white" />}
                iconBg="bg-[#f4b400]"
                subText=""
              />
              <StatCard
                title="Đã Nghỉ"
                value={droppedStudents}
                icon={<SquarePen className="h-4 w-4 text-white" />}
                iconBg="bg-[#ef4444]"
                subText=""
              />
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
              <div className="rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                <h2 className="text-[16px] font-bold text-[#111827]">Giới Tính</h2>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#eef5ff] px-6 py-5 text-center">
                    <div className="text-[32px] font-extrabold leading-none text-[#1f5ed9]">
                      {maleCount}
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#4b67a8]">Nam</div>
                  </div>

                  <div className="rounded-xl bg-[#fff1f6] px-6 py-5 text-center">
                    <div className="text-[32px] font-extrabold leading-none text-[#d81b7d]">
                      {femaleCount}
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#b75486]">Nữ</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#111827]">
                  <GraduationCap className="h-4 w-4 text-[#111827]" />
                  Học Viên Theo Khóa
                </h2>

                <div className="mt-6 space-y-4">
                  {loading ? (
                    <div className="text-sm text-slate-500">Đang tải dữ liệu...</div>
                  ) : courseStats.length ? (
                    courseStats.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-medium text-[#111827]">
                            {course.name}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <div className="text-[11px] text-[#8b91a1]">
                            {formatVND(course.fee_per_session)}
                          </div>
                          <div className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#edf2ff] px-2 text-[11px] font-bold text-[#4f6db8]">
                            {course.students}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-500">
                      Chưa có dữ liệu khóa học trong Supabase.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#e6e8ef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[#111827]">Học Sinh Mới Nhất</h2>
                <Link
                  href="/students"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0b3f9c] hover:underline"
                >
                  Xem tất cả
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-[#eef0f5]">
                <table className="min-w-full border-collapse">
                  <thead className="bg-[#f8f9fc]">
                    <tr className="text-left text-[12px] text-[#7b8190]">
                      <th className="px-4 py-3 font-semibold">Học viên</th>
                      <th className="px-4 py-3 font-semibold">Khóa học</th>
                      <th className="px-4 py-3 font-semibold">Giới tính</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-sm text-[#7b8190]">
                          Đang tải dữ liệu...
                        </td>
                      </tr>
                    ) : latestStudents.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-sm text-[#7b8190]">
                          Chưa có học sinh nào.
                        </td>
                      </tr>
                    ) : (
                      latestStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="border-t border-[#eef0f5] text-[14px] text-[#111827]"
                        >
                          <td className="px-4 py-3 font-medium">{student.name}</td>
                          <td className="px-4 py-3">{student.course}</td>
                          <td className="px-4 py-3">{student.gender}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconBg,
  subText,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
  subText?: string;
}) {
  return (
    <div className="rounded-xl border border-[#e6e8ef] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[13px] text-[#7b8190]">{title}</div>
          <div className="mt-2 text-[18px] font-extrabold leading-none text-[#111827]">
            {value}
          </div>
          {subText ? (
            <div className="mt-2 text-[11px] text-[#9aa1b2]">{subText}</div>
          ) : (
            <div className="mt-2 h-[14px]" />
          )}
        </div>

        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}