"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, MessageSquare, NotebookPen, AlertTriangle, CalendarDays } from "lucide-react";
import { daysLabel, daysUntil } from "@/lib/exams";
import { ExamAlert } from "@/components/exam-alert";
import { useCalendar, upcoming } from "@/components/local-calendar";

export default function Dashboard() {
  const {rows,ready,error} = useCalendar();
  const {next,alarm} = upcoming(rows);
  const [greeting,setGreeting] = useState("Welcome");
  useEffect(()=>{
    const hour = new Date().getHours();
    setGreeting(hour<12?"Good morning":hour<18?"Good afternoon":"Good evening");
  },[]);
  return <div className="space-y-8">
    <header>
      <h1 className="text-2xl font-semibold tracking-tight">{greeting} 👋</h1>
      <p className="text-ink-soft mt-1">24 chats · 5 courses</p>
    </header>
    <div className="grid grid-cols-3 gap-4">
      <Stat icon={BookOpen} label="Courses" value={5} href="/courses"/>
      <Stat icon={MessageSquare} label="Conversations" value={24} href="/search"/>
      <Stat icon={NotebookPen} label="Smart Notes" value={12} href="/notes"/>
    </div>
    <section className="cozy-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold flex items-center gap-2 text-accent"><CalendarDays size={15}/> Upcoming exams & assignments</h2>
        <Link href="/exams" className="text-xs text-ink-soft hover:text-ink">Manage</Link>
      </div>
      {error ? <p role="alert">{error}</p> : !ready ? <p>Loading…</p> : !next.length ?
        <p className="text-sm text-ink-soft mt-2">No upcoming events.</p> :
        <ul className="mt-3 space-y-1.5">{next.map(e=>
          <li key={e.id} className="text-sm flex justify-between gap-3">
            <span>{e.title}{e.course && " · "+e.course}{e.kind==="ASSIGNMENT" && " · Assignment"}</span>
            <span className="text-ink-soft shrink-0">{daysLabel(daysUntil(e.date))}</span>
          </li>)}</ul>}
    </section>
    <section className="rounded-xl border border-line bg-warning-soft/60 p-5">
      <h2 className="text-sm font-medium flex items-center gap-2 text-warning"><AlertTriangle size={15}/> Needs your attention</h2>
      <ul className="mt-3 space-y-2 text-sm">
        <li><strong>Object-Oriented Programming:</strong> Review the difference between inheritance and composition.</li>
        <li><strong>Theory of Computation:</strong> Revisit DFA and NFA equivalence.</li>
      </ul>
    </section>
    <div className="flex gap-3">
      <Link href="/import" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:opacity-90">Import your ChatGPT history <ArrowRight size={15}/></Link>
      <Link href="/studio" className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium hover:bg-accent-soft/40">Start a learning session</Link>
    </div>
    {ready && alarm && <ExamAlert key={alarm.id+alarm.date} exam={alarm}/>}
  </div>;
}

function Stat({icon:Icon,label,value,href}:{icon:React.ElementType;label:string;value:number;href:string}) {
  return <Link href={href} className="rounded-xl border border-line bg-surface p-5 hover:border-accent/40 transition-colors">
    <Icon size={18} className="text-accent"/>
    <div className="mt-3 text-2xl font-semibold">{value}</div>
    <div className="text-sm text-ink-soft">{label}</div>
  </Link>;
}
