"use client";
import {useState} from "react";import {guideArtwork} from "@/lib/guideArtwork";
export default function ShareGuide({slug,title}:{slug:string;title:string}){
 const [status,setStatus]=useState("");const url="https://www.alreadypicked.com/"+slug;const asset=guideArtwork(slug);
 const pin=new URLSearchParams({url,description:title,media:"https://www.alreadypicked.com/pin/"+slug});
 return <details className="guide-share-menu"><summary title="Share buying guide"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"/></svg><span className="sr-only">Share buying guide</span></summary><div className="guide-share-popover"><button type="button" className="curated-action curated-action-secondary" onClick={async()=>{try{await navigator.clipboard.writeText(url);setStatus("Link copied.");}catch{setStatus(url);}}}>Copy guide link</button>{asset&&<a className="curated-action curated-action-secondary" href={"https://www.pinterest.com/pin/create/button/?"+pin.toString()} target="_blank" rel="noopener">Share to Pinterest</a>}<p aria-live="polite" className="curated-disclosure">{status}</p></div></details>;
}
