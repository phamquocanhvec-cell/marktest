"use client";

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
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Học Sinh", icon: Users, href: "/students" },
  { label: "Khóa Học", icon: BookOpen, href: "/courses" },
  { label: "Buổi Học", icon: CalendarCheck, href: "/sessions" },
  { label: "Học Phí", icon: Wallet, href: "/tuition" },
  { label: "Nhật Ký Giảng Dạy", icon: NotebookPen, href: "/teaching-log", tag: "Sắp có" },
];

export default function AdminShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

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
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] transition ${
                      active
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
                  {title}
                </h1>
                {subtitle ? (
                  <p className="mt-1 text-[12px] text-[#7b8190]">{subtitle}</p>
                ) : null}
              </div>

              {action ? <div>{action}</div> : null}
            </div>

            {children}
          </div>
        </section>
      </div>
    </main>
  );
}