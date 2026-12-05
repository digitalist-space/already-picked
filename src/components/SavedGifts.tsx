"use client";
import {useSyncExternalStore} from "react";
import Link from "next/link";
import type {CuratedPick} from "@/lib/curatedPublic";
import {parseSaved,SAVED_KEY,SAVED_EVENT,type SavedGift} from "@/lib/savedGifts";
import ShareGiftList from "./ShareGiftList";
import {trackShopEvent} from "@/lib/analytics";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(SAVED_EVENT,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(SAVED_EVENT,fn);};}
function snapshot(){try{return localStorage.getItem(SAVED_KEY)||"[]";}catch{return "[]";}}
function serverSnapshot(){return "[]";}
function write(items:SavedGift[]){try{localStorage.setItem(SAVED_KEY,JSON.stringify(items));window.dispatchEvent(new Event(SAVED_EVENT));return true;}catch{return false;}}
function useSaved(){return parseSaved(useSyncExternalStore(subscribe,snapshot,serverSnapshot));}
export function SaveGiftButton({id}:{id:string}){
 const items=useSaved();const saved=items.some(x=>x.id===id);
 return <button type="button" className="curated-action curated-action-secondary" aria-pressed={saved} onClick={()=>{const current=parseSaved(snapshot());const exists=current.some(x=>x.id===id);if(!exists&&current.length>=100)return;if(write(exists?current.filter(x=>x.id!==id):[...current,{id,recipient:"",note:""}]))trackShopEvent(exists?"gift_removed":"gift_saved");}}>{saved?"Saved ✓":"Save gift"}</button>;
}
export default function SavedGifts({picks}:{picks:CuratedPick[]}){
 const saved=useSaved();const update=(id:string,field:"recipient"|"note",value:string)=>write(parseSaved(snapshot()).map(x=>x.id===id?{...x,[field]:value}:x));
 return <div className="space-y-4"><p className="curated-disclosure">Saved on this device only. No account needed. Names and notes are never sent to our analytics.</p>{!saved.length?<p>No gifts saved yet. <Link className="underline" href="/products">Browse our picks</Link> or <Link className="underline" href="/gift-finder">find a gift</Link>.</p>:<><p aria-live="polite">{saved.length} saved ideas</p><ShareGiftList ids={saved.map(x=>x.id)}/><div className="curated-pick-grid">{saved.map(item=>{const p=picks.find(x=>x.id===item.id);return <article className="curated-pick-card" key={item.id}><h2 className="font-semibold">{p?.name||"Previously saved product"}</h2>{p?<Link className="underline text-sm" href={"/"+p.guides[0].slug}>View buying guide</Link>:<p className="text-sm">This reference is no longer in the published shortlist.</p>}<label className="curated-filter">For whom?<input className="curated-filter-control" maxLength={80} value={item.recipient} onChange={e=>update(item.id,"recipient",e.target.value)}/></label><label className="curated-filter">Note<textarea className="curated-filter-control" maxLength={200} rows={2} value={item.note} onChange={e=>update(item.id,"note",e.target.value)}/></label><button type="button" className="curated-action curated-action-secondary" onClick={()=>{if(write(parseSaved(snapshot()).filter(x=>x.id!==item.id)))trackShopEvent("gift_removed");}}>Remove</button></article>;})}</div><button type="button" className="curated-action curated-action-secondary" onClick={()=>{if(window.confirm("Remove all saved gifts from this device?"))write([]);}}>Clear saved gifts</button></>}</div>;
}
