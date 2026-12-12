import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import { RegisterSw } from "@/components/RegisterSw";
import { BRAND, BRAND_FULL, BRANCH, TAGLINE } from "@/lib/brand";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
});

const DESCRIPTION = `${TAGLINE} ${BRANCH} สมุทรปราการ — กวดวิชาคณิต อังกฤษ วิทย์ ไทย จีน โค้ดดิ้ง เรียนกับครูตัวจริง ฝึกต่อที่บ้านด้วยแบบฝึกหัดออนไลน์แบบเกม ทดลองเรียนฟรี`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND_FULL} | ${TAGLINE}`, template: `%s | ${BRAND}` },
  description: DESCRIPTION,
  keywords: ["กวดวิชา บางพลี", "เรียนพิเศษ บางพลี", "เรียนพิเศษ ป.1-ม.3", "กวดวิชา สมุทรปราการ", "วัดหลวงพ่อโต", BRAND],
  openGraph: { type: "website", locale: "th_TH", siteName: BRAND_FULL, title: BRAND_FULL, description: DESCRIPTION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f59e0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${notoThai.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <RegisterSw />
      </body>
    </html>
  );
}
