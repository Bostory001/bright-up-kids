import type { Metadata } from "next";
import { Suspense } from "react";
import { PortfolioView } from "./PortfolioView";

const title = "ผลงานของนักสร้างตัวน้อย";
const description = "มาดูและลองเล่นผลงานที่น้องสร้างเอง";

// ผลงานเด็ก: เปิดได้เฉพาะคนที่มีลิงก์ ไม่ให้เครื่องมือค้นหาเก็บ
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description } };

export default function PortfolioPage() {
  return (
    <Suspense fallback={<main className="flex-1 p-6 text-center text-gray-600">กำลังโหลด...</main>}>
      <PortfolioView />
    </Suspense>
  );
}
