"use client";

import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/me";
import { Button, Card, ErrorText } from "@/components/ui";
import { monthTh, shiftMonth, useLoad } from "@/lib/client/api";

export default function DashboardPage() {
  const { me } = useMe();
  const [month, setMonth] = useState("");
  const { data: d, error } = useLoad(`admin/dashboard${month ? `?month=${month}` : ""}`);
  if (error) return <ErrorText>{error}</ErrorText>;
  if (!d) return <p className="text-gray-500">กำลังโหลด...</p>;

  const cards = [
    { href: "/admin/students", label: "นักเรียนที่เรียนอยู่", value: d.students, unit: "คน" },
    { href: "/admin/applications", label: "ใบสมัครรออนุมัติ", value: d.pendingApplications, unit: "ใบ", alert: d.pendingApplications > 0 },
    { href: "/admin/invoices", label: "สลิปรอตรวจ", value: d.slipsToCheck, unit: "ใบ", alert: d.slipsToCheck > 0 },
    { href: "/admin/invoices", label: `ค้างชำระ ${d.unpaidCount} ใบ`, value: d.unpaidAmount.toLocaleString(), unit: "บาท" },
    { href: "/admin/rewards", label: "ของรางวัลรอส่งมอบ", value: d.pendingRedemptions, unit: "รายการ", alert: d.pendingRedemptions > 0 },
    { href: "/admin/rewards", label: "งบของรางวัล", value: `${d.rewardSpent.toLocaleString()} / ${d.rewardBudget.toLocaleString()}`, unit: "บาท" },
  ];
  // การเงินของเดือนที่เลือก — รายรับ − รายจ่าย − royalty (คิดฝั่ง server ที่ lib/finance.ts)
  const f = d.finance;
  const money = [
    { href: "/admin/invoices", label: "รายรับค่าเรียน", value: f.revenue, color: "text-green-700" },
    { href: "/admin/expenses", label: "รายจ่าย (รวมของใช้)", value: f.expense, color: "" },
    { href: "/admin/expenses", label: "กำไรประมาณการ", value: f.profit, color: f.profit >= 0 ? "text-green-700" : "text-red-600" },
  ];
  const budget = d.budget;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">ภาพรวม</h1>
        <div className="flex items-center gap-2">
          {me.role === "owner" && (
            <Button variant="ghost" aria-label="เดือนก่อน" onClick={() => setMonth(shiftMonth(d.month, -1))}>
              ‹
            </Button>
          )}
          <span className="min-w-28 text-center font-semibold">{monthTh(d.month)}</span>
          {me.role === "owner" && (
            <Button variant="ghost" aria-label="เดือนถัดไป" onClick={() => setMonth(shiftMonth(d.month, 1))}>
              ›
            </Button>
          )}
        </div>
      </div>
      {budget && (budget.overCount > 0 || budget.warnCount > 0) && (
        <Link href="/admin/budget">
          <Card className={`mb-3 border-2 ${budget.overCount ? "border-red-300" : "border-amber-300"}`}>
            <b className={budget.overCount ? "text-red-700" : "text-amber-700"}>
              {budget.overCount > 0 ? `เกินงบ ${budget.overCount} หมวด` : `ใกล้เต็มงบ ${budget.warnCount} หมวด`}
            </b>
            <div className="text-sm text-gray-600">
              {budget.lines
                .filter((l: { over: boolean; usedPercent: number | null }) => l.over || (l.usedPercent ?? 0) >= 80)
                .map((l: { label: string; usedPercent: number | null }) => `${l.label} ${l.usedPercent}%`)
                .join(" · ")}
            </div>
          </Card>
        </Link>
      )}
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        {money.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card>
              <div className="text-sm text-gray-500">{c.label}</div>
              <div className={`mt-1 text-2xl font-bold ${c.color}`}>
                ฿{c.value.toLocaleString("th-TH", { maximumFractionDigits: 0 })}
              </div>
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card className={c.alert ? "border-2 border-amber-400" : ""}>
              <div className="text-sm text-gray-500">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">
                {c.value} <span className="text-sm font-normal text-gray-500">{c.unit}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
