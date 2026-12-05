"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CuratedPick } from "@/lib/curatedPublic";

export function CuratedShopLink({pick}: {pick:CuratedPick}) {
  return <a href={pick.href} target="_blank" rel={pick.paid ? "nofollow sponsored noopener" : "nofollow noopener"} referrerPolicy="strict-origin-when-cross-origin" className="inline-block rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-800">View on Amazon{pick.paid ? " (paid link)" : ""}</a>;
}
export function CuratedDisclosure({picks}: {picks:CuratedPick[]}) {
  return <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
    <p>These are selected product references, not live price or stock listings. Confirm the current price, availability, dimensions and suitability on the retailer page before buying. Product photos, prices and ratings are not displayed here.</p>
    {picks.some((pick)=>pick.paid) && <p><strong>Affiliate disclosure:</strong> As an Amazon Associate, I earn from qualifying purchases. Links marked as paid may earn us a commission.</p>}
  </div>;
}
export default function CuratedCatalog({picks,returnTo}: {picks:CuratedPick[];returnTo:string}) {
  const [query,setQuery] = useState("");
  const [type,setType] = useState("");
  const [selected,setSelected] = useState<string[]>([]);
  const types = useMemo(()=>[...new Set(picks.map(p=>p.type))].sort(),[picks]);
  const visible = useMemo(()=>picks.filter(p=>(!type || p.type===type) && [p.name,p.type,p.category,p.useCase,...p.guides.map(g=>g.title)].join(" ").toLowerCase().includes(query.trim().toLowerCase())),[picks,type,query]);
  const compareUrl = "/compare?" + new URLSearchParams({ids:selected.join(","),returnTo}).toString();
  if (!picks.length) return <p>Selected products are temporarily unavailable for this guide. The buying advice remains available.</p>;
  return <div className="space-y-5">
    <CuratedDisclosure picks={picks}/>
    <div className="flex flex-wrap gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium">Search picks<input type="search" value={query} onChange={e=>setQuery(e.target.value)} className="rounded-lg border border-gray-300 bg-transparent px-3 py-2" placeholder="Search product or type"/></label>
      <label className="flex flex-col gap-1 text-sm font-medium">Product type<select value={type} onChange={e=>setType(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:bg-gray-800"><option value="">All types</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p aria-live="polite" className="text-sm">{visible.length} of {picks.length} selected products · {selected.length}/4 chosen to compare</p>
      <div className="flex items-center gap-3">{selected.length>0 && <button type="button" className="text-sm underline" onClick={()=>setSelected([])}>Clear selection</button>}{selected.length>=2 && <Link className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white" href={compareUrl}>Compare {selected.length} products</Link>}</div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map(pick=><article key={pick.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{pick.type}</p>
        <h3 className="font-semibold leading-snug">{pick.name}</h3>
        <p className="text-sm">Selection focus: {pick.useCase}</p>
        <p className="text-xs text-gray-500">Listing reference: {pick.id}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2"><CuratedShopLink pick={pick}/><button type="button" aria-pressed={selected.includes(pick.id)} disabled={selected.length>=4&&!selected.includes(pick.id)} onClick={()=>setSelected(old=>old.includes(pick.id)?old.filter(id=>id!==pick.id):old.length<4?[...old,pick.id]:old)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50">{selected.includes(pick.id)?"Remove from compare":"Add to compare"}</button></div>
      </article>)}
    </div>
    {visible.length===0 && <p>No selected products match these filters.</p>}
    {selected.length>=2 && <Link className="inline-block rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white" href={compareUrl}>Compare {selected.length} selected products</Link>}
  </div>;
}
