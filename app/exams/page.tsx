"use client";

import Link from "next/link";
import { useState } from "react";
import { useCalendar, type Entry } from "@/components/local-calendar";
import { daysLabel, daysUntil } from "@/lib/exams";

export default function ExamsPage() {
  const {rows,ready,error,save} = useCalendar();
  const [edit,setEdit] = useState<Entry | null>(null);
  const field = "block mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2";
  return <div className="space-y-6">
    <Link href="/" className="text-sm text-accent">← Dashboard</Link>
    <h1 className="text-2xl font-bold tracking-tight">Exam calendar</h1>
    <form key={edit?.id ?? "new"} className="cozy-card p-5 grid gap-4 sm:grid-cols-2 text-sm"
      onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const id = edit?.id ?? crypto.randomUUID();
        const title = String(data.get("title")).trim();
        if (!title) return;
        if (save(id,{id,title,course:String(data.get("course")).trim(),
          kind:data.get("kind")==="EXAM" ? "EXAM":"ASSIGNMENT",
          date:String(data.get("date"))+"T09:00:00"})) {
          form.reset(); setEdit(null);
        }
      }}>
      <label>Title<input className={field} name="title" required pattern=".*\S.*" maxLength={120} defaultValue={edit?.title} placeholder="Midterm"/></label>
      <label>Course (optional)<input className={field} name="course" maxLength={100} defaultValue={edit?.course} placeholder="CENG211"/></label>
      <label>Date<input className={field} name="date" required type="date" defaultValue={edit?.date.slice(0,10)}/></label>
      <label>Type<select className={field} name="kind" defaultValue={edit?.kind ?? "EXAM"}>
        <option value="EXAM">Exam</option><option value="ASSIGNMENT">Assignment</option>
      </select></label>
      <div className="flex gap-4"><button disabled={!ready} className="rounded-lg bg-accent text-white px-4 py-2">{edit?"Save changes":"Add event"}</button>
        {edit && <button type="button" onClick={()=>setEdit(null)}>Cancel</button>}</div>
      <p className="text-ink-soft">Saved in this browser only. Dashboard alerts cover exams today and tomorrow.</p>
    </form>
    {error && <p role="alert">{error}</p>}
    {ready && !rows.length && <p>No events yet.</p>}
    {rows.map(e=><div key={e.id} className="cozy-card p-4 flex flex-wrap items-center gap-4 text-sm">
      <div className="flex-1"><strong>{e.title}</strong> {e.course}
        <p className="text-ink-soft">{e.kind==="EXAM"?"Exam":"Assignment"} · {new Date(e.date).toLocaleDateString()} · {daysLabel(daysUntil(e.date))}</p>
      </div>
      <button className="text-accent" onClick={()=>{setEdit(e);window.scrollTo(0,0)}}>Edit</button>
      <button className="text-warning" onClick={()=>{if(confirm("Delete this event?") && save(e.id) && edit?.id===e.id) setEdit(null)}}>Delete</button>
    </div>)}
  </div>;
}
