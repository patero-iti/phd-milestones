import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { BookOpen, Calendar, CheckSquare, Users, BarChart3, GraduationCap, TrendingUp, Library } from "lucide-react";

export const metadata: Metadata = {
  title: "PhD Milestones & Thesis Command Center",
  description: "Track chapters, 90,000-word budget, 24-month roadmap and supervisor goals",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        {/* Navigation Header */}
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="bg-indigo-600 text-white p-2 rounded-lg shadow-sm">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <Link href="/" className="font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
                    PhD Command Center
                    <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">
                      Radio DADAA
                    </span>
                  </Link>
                  <p className="text-xs text-slate-500">24-Month Completion & 90k Word Budget</p>
                </div>
              </div>

              <nav className="flex items-center space-x-1 text-xs sm:text-sm font-medium overflow-x-auto">
                <Link
                  href="/"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/literature"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800 font-semibold transition whitespace-nowrap"
                >
                  <Library className="w-4 h-4" />
                  <span>Literature Matrix</span>
                </Link>
                <Link
                  href="/word-budget"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Word Budget</span>
                </Link>
                <Link
                  href="/roadmap"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Roadmap</span>
                </Link>
                <Link
                  href="/supervisor"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  <span>Supervisor</span>
                </Link>
                <Link
                  href="/checklists"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Audits</span>
                </Link>
                <Link
                  href="/analytics"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-indigo-600 transition whitespace-nowrap"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Analytics</span>
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>PhD Research Project: Disability Sovereignty, Sonic Citizenship & Community Radio (Radio DADAA)</p>
          <p className="mt-1 text-slate-400">Murdoch University • Dennis Collins • PhD Thesis Operating System</p>
        </footer>
      </body>
    </html>
  );
}
