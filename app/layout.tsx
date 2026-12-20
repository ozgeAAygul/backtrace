import type { Metadata } from "next";
import "./globals.css";
import { TopBar } from "@/components/topbar";
import { ExamAlert } from "@/components/exam-alert";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "stack404",
  description: "Learn. Explain. Give Back.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="p-4">
          <div className="cozy-window overflow-hidden min-h-[calc(100vh-2rem)]">
            <TopBar notionUrl={null} />

            <main className="px-8 py-6 max-w-6xl mx-auto w-full">
              {children}
            </main>
          </div>
        </div>

        <ExamAlert exam={null} />
      </body>
    </html>
  );
}
