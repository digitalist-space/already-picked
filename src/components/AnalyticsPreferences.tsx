"use client";
import Script from "next/script";
import { useSyncExternalStore } from "react";

const KEY = "alreadypicked.analytics";
const EVENT = "alreadypicked.analytics.change";
const ID = "G-X14NZRVE7J";
type Choice = "unset" | "allowed" | "denied";
function readChoice(): Choice {
  try {
    const choice = window.localStorage.getItem(KEY);
    return choice === "allowed" || choice === "denied" ? choice : "unset";
  } catch { return "unset"; }
}
function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", notify);
  };
}
function serverChoice(): Choice { return "unset"; }
function setChoice(choice: Choice) {
  try { window.localStorage.setItem(KEY, choice); } catch { return; }
  if (choice === "denied") {
    (window as unknown as Record<string, unknown>)["ga-disable-" + ID] = true;
    for (const entry of document.cookie.split(";")) {
      const name = entry.split("=")[0].trim();
      if (name === "_ga" || name.startsWith("_ga_")) {
        for (const domain of ["", "; domain=" + location.hostname, "; domain=alreadypicked.com"]) {
          document.cookie = name + "=; Max-Age=0; path=/" + domain;
        }
      }
    }
    // Reload to remove previously loaded analytics scripts.
    window.location.reload();
    return;
  }
  window.dispatchEvent(new Event(EVENT));
}
export default function AnalyticsPreferences() {
  const choice = useSyncExternalStore(subscribe, readChoice, serverChoice);
  return <div className="mb-4 text-center text-xs leading-5 text-gray-500">
    <p>Optional analytics help us understand which guides readers find useful. Current preference: {choice === "allowed" ? "allowed" : "off"}.</p>
    <div className="mt-2 flex justify-center gap-3">
      <button type="button" className="rounded border px-3 py-1 underline" aria-pressed={choice === "allowed"} onClick={() => setChoice("allowed")}>Allow analytics</button>
      <button type="button" className="rounded border px-3 py-1 underline" aria-pressed={choice === "denied"} onClick={() => setChoice("denied")}>Keep analytics off</button>
    </div>
    {choice === "allowed" && <>
      <Script id="analytics-init" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${ID}', {allow_google_signals:false, allow_ad_personalization_signals:false});
      `}</Script>
      <Script src={"https://www.googletagmanager.com/gtag/js?id=" + ID} strategy="afterInteractive" />
    </>}
  </div>;
}
