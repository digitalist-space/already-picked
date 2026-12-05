"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
export type GuideSection={id:string;label:string};
export default function GuideSectionNav({sections}:{sections:GuideSection[]}){
 const nav=useRef<HTMLElement>(null);const [active,setActive]=useState("");
 useEffect(()=>{
  const node=nav.current;const root=node?.closest<HTMLElement>(".shopping-guide");const header=document.querySelector<HTMLElement>(".site-header");if(!node||!root)return;
  let frame=0;
  function update(){const headerHeight=header?.getBoundingClientRect().height||0;const navHeight=node!.getBoundingClientRect().height;root!.style.setProperty("--guide-header-height",headerHeight+"px");root!.style.setProperty("--guide-scroll-offset",(headerHeight+navHeight+18)+"px");const line=headerHeight+navHeight+36;let current="";for(const s of sections){const el=document.getElementById(s.id);if(el&&el.getBoundingClientRect().top<=line)current=s.id;}setActive(current||sections[0]?.id||"");}
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  const resize=new ResizeObserver(schedule);if(header)resize.observe(header);resize.observe(node);window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);schedule();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);root.style.removeProperty("--guide-header-height");root.style.removeProperty("--guide-scroll-offset");};
 },[sections]);
 return <nav ref={nav} aria-label="Guide sections" className="guide-section-nav">{sections.map(s=><a key={s.id} href={"#"+s.id} aria-current={active===s.id?"location":undefined}>{s.label}</a>)}<Link href="/saved">My gifts</Link></nav>;
}
