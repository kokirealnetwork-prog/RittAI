import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c } from "next/font/google";
import { SolidsProvider } from "@/components/solids-provider";
import "./globals.css";

const rounded = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-rounded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RittAI",
  description: "中学数学の立体を、問題の写真から3Dでイメージできるアプリ",
  appleWebApp: {
    capable: true,
    title: "RittAI",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e7f7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${rounded.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-[#1a4a44]">
        <SolidsProvider>{children}</SolidsProvider>
      </body>
    </html>
  );
}
