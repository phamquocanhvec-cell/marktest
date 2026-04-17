"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Search, X } from "lucide-react";
import AdminShell from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/client";

type TuitionRow = {
  student_id: string;
  full_name: string;
  course_name: string;
  fee_per_session: number;
  billing_month: string;
  present_count: number;
  amount_due: number;
  amount_paid: number;
  remaining_amount: number;
  payment_status: string;
};

type PaymentStatus = "all" | "paid" | "partial" | "unpaid" | "no_charge";

function formatMoney(value: number) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function paymentStatusLabel(value: string) {
  if (value === "paid") return "Đã đóng đủ";
  if (value === "partial") return "Còn thiếu";
  if (value === "unpaid") return "Chưa đóng";
  if (value === "no_charge") return "Không phát sinh";
  return "—";
}

function paymentStatusClass(value: string) {
  if (value === "paid") return "bg-[#ecfdf3] text-[#16a34a]";
  if (value === "partial") return "bg-[#fff7ed] text-[#ea580c]";
  if (value === "unpaid") return "bg-[#fef2f2] text-[#dc2626]";
  return "bg-[#f3f4f6] text-[#6b7280]";
}

function toBillingMonth(date: Date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  return `${y}-${m}-01`;
}

function monthLabel(date: Date) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const year = date.getFullYear();
  return `Tháng ${month} ${year}`;
}

function parseBillingMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

export default function TuitionPage() {
  const supabase = createClient();

  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(2026, 3, 1));
  const [rows, setRows] = useState<TuitionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus>("all");

  const [editingRow, setEditingRow] = useState<TuitionRow | null>(null);
  const [paymentInput, setPaymentInput] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedMonth = useMemo(() => toBillingMonth(currentMonth), [currentMonth]);

  const fetchSummary = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("tuition_monthly_summary")
      .select("*")
      .eq("billing_month", selectedMonth)
      .order("full_name", { ascending: true });

    if (error) {
      console.error("Lỗi lấy tuition summary:", error);
      setRows([]);
    } else {
      setRows((data as TuitionRow[]) || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        row.full_name.toLowerCase().includes(search.toLowerCase()) ||
        row.course_name.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : row.payment_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rows, search, statusFilter]);

  const summary = useMemo(() => {
    const totalDue = filteredRows.reduce(
      (sum, item) => sum + Number(item.amount_due || 0),
      0
    );
    const totalPaid = filteredRows.reduce(
      (sum, item) => sum + Number(item.amount_paid || 0),
      0
    );
    const totalRemaining = filteredRows.reduce(
      (sum, item) => sum + Math.max(Number(item.remaining_amount || 0), 0),
      0
    );
    const paidCount = filteredRows.filter(
      (item) => item.payment_status === "paid"
    ).length;

    return { totalDue, totalPaid, totalRemaining, paidCount };
  }, [filteredRows]);

  const openEditModal = (row: TuitionRow) => {
    setEditingRow(row);
    setPaymentInput(String(Number(row.amount_paid || 0)));
  };

  const closeEditModal = () => {
    setEditingRow(null);
    setPaymentInput("");
  };

  const handleSavePayment = async () => {
    if (!editingRow) return;

    const amount = Number(paymentInput || 0);
    if (Number.isNaN(amount) || amount < 0) {
      alert("Số tiền đã đóng không hợp lệ.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("payments").upsert(
      {
        student_id: editingRow.student_id,
        billing_month: editingRow.billing_month,
        amount_paid: amount,
        payment_note: `Cập nhật từ giao diện học phí - ${new Date().toLocaleString(
          "vi-VN"
        )}`,
      },
      {
        onConflict: "student_id,billing_month",
      }
    );

    setSaving(false);

    if (error) {
      console.error("Lỗi lưu payment:", error);
      alert("Lưu thanh toán thất bại.");
      return;
    }

    closeEditModal();
    await fetchSummary();
  };

  const prevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  return (
    <>
      <AdminShell
        title="Quản Lý Học Phí"
        subtitle="Dữ liệu buổi học lấy tự động từ điểm danh"
        action={
          <div className="flex items-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-2 py-2 text-[12px] font-semibold text-[#111827]">
            <button
              onClick={prevMonth}
              className="rounded p-1 hover:bg-[#f3f4f6]"
              type="button"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[110px] text-center">{monthLabel(currentMonth)}</span>
            <button
              onClick={nextMonth}
              className="rounded p-1 hover:bg-[#f3f4f6]"
              type="button"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard title="TỔNG PHẢI THU" value={formatMoney(summary.totalDue)} />
          <SummaryCard
            title="ĐÃ THU ĐƯỢC"
            value={formatMoney(summary.totalPaid)}
            valueClass="text-[#16a34a]"
          />
          <SummaryCard
            title="CÒN CHƯA THU"
            value={formatMoney(summary.totalRemaining)}
            valueClass="text-[#ef4444]"
          />
          <SummaryCard
            title="ĐÃ ĐÓNG ĐỦ"
            value={`${summary.paidCount}/${filteredRows.length}`}
            valueClass="text-[#0b3f9c]"
          />
        </div>

        <div className="mt-4 rounded-xl border border-[#e6e8ef] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98a0b3]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên học sinh hoặc khóa học..."
                className="h-10 w-full rounded-md border border-[#dfe3ec] bg-white pl-9 pr-3 text-[13px] outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PaymentStatus)}
              className="h-10 rounded-md border border-[#dfe3ec] bg-white px-3 text-[13px] text-[#4b5563] outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="paid">Đã đóng đủ</option>
              <option value="partial">Còn thiếu</option>
              <option value="unpaid">Chưa đóng</option>
              <option value="no_charge">Không phát sinh</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#e6e8ef] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <table className="min-w-full border-collapse">
            <thead className="bg-[#f8f9fc]">
              <tr className="text-left text-[12px] text-[#7b8190]">
                <th className="px-4 py-3 font-semibold">STT</th>
                <th className="px-4 py-3 font-semibold">HỌC SINH</th>
                <th className="px-4 py-3 font-semibold">KHÓA HỌC</th>
                <th className="px-4 py-3 font-semibold">HP/BUỔI</th>
                <th className="px-4 py-3 font-semibold">SỐ BUỔI</th>
                <th className="px-4 py-3 font-semibold">PHẢI THU</th>
                <th className="px-4 py-3 font-semibold">ĐÃ ĐÓNG</th>
                <th className="px-4 py-3 font-semibold">CÒN LẠI</th>
                <th className="px-4 py-3 font-semibold">TRẠNG THÁI</th>
                <th className="px-4 py-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-6 text-center text-sm text-[#7b8190]"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-6 text-center text-sm text-[#7b8190]"
                  >
                    Chưa có dữ liệu học phí trong tháng này.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, index) => (
                  <tr
                    key={`${row.student_id}-${row.billing_month}`}
                    className="border-t border-[#eef0f5] text-[14px] text-[#111827]"
                  >
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium">{row.full_name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#edf2ff] px-2 py-1 text-[12px] text-[#4f6db8]">
                        {row.course_name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {formatMoney(Number(row.fee_per_session))}
                    </td>
                    <td className="px-4 py-3">{row.present_count}</td>
                    <td className="px-4 py-3">
                      {formatMoney(Number(row.amount_due))}
                    </td>
                    <td className="px-4 py-3">
                      {formatMoney(Number(row.amount_paid))}
                    </td>
                    <td className="px-4 py-3">
                      {formatMoney(Math.max(Number(row.remaining_amount), 0))}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-[12px] font-semibold ${paymentStatusClass(
                          row.payment_status
                        )}`}
                      >
                        {paymentStatusLabel(row.payment_status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(row)}
                        className="rounded p-1 text-[#6b7280] hover:bg-[#f3f4f6]"
                      >
                        <Pencil className="h-4 w-4 cursor-pointer" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminShell>

      {editingRow ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#111827]">
                  Cập nhật học phí
                </h3>
                <p className="mt-1 text-sm text-[#6b7280]">
                  {editingRow.full_name} · {editingRow.course_name}
                </p>
                <p className="mt-1 text-sm text-[#6b7280]">
                  {monthLabel(parseBillingMonth(editingRow.billing_month))}
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="rounded p-1 hover:bg-[#f3f4f6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <InfoRow label="Phải thu" value={formatMoney(editingRow.amount_due)} />
              <InfoRow
                label="Đã đóng hiện tại"
                value={formatMoney(editingRow.amount_paid)}
              />

              <div>
                <label className="mb-1 block text-sm font-medium text-[#111827]">
                  Nhập số tiền đã đóng
                </label>
                <input
                  type="number"
                  value={paymentInput}
                  onChange={(e) => setPaymentInput(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#dfe3ec] px-3 text-[14px] outline-none"
                  placeholder="Ví dụ: 300000"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-md border border-[#dfe3ec] px-4 py-2 text-sm font-medium text-[#374151]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSavePayment}
                disabled={saving}
                className="rounded-md bg-[#083b9a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a45b2] disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Lưu thanh toán"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function SummaryCard({
  title,
  value,
  valueClass,
}: {
  title: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl border border-[#e6e8ef] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="text-[12px] text-[#7b8190]">{title}</div>
      <div
        className={`mt-2 text-[28px] font-extrabold ${
          valueClass || "text-[#111827]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-[#f8f9fc] px-3 py-2 text-sm">
      <span className="text-[#6b7280]">{label}</span>
      <span className="font-semibold text-[#111827]">{value}</span>
    </div>
  );
}