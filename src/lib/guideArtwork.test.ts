import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {EDITORIAL_GUIDES} from "./guideEditorial.ts";
import {guideArtwork} from "./guideArtwork.ts";
test("every editorial guide has distinct, local artwork",()=>{
 const assets = new Set<string>();
 for(const slug of Object.keys(EDITORIAL_GUIDES)){
  const path=guideArtwork(slug);
  assert.ok(path,slug);
  assert.ok(!assets.has(path),slug);
  assets.add(path);
  const svg=readFileSync(new URL("../../public"+path,import.meta.url),"utf8");
  assert.match(svg,/<svg [^>]*viewBox="0 0 800 450"/);
  assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|href\s*=/i);
 }
 assert.equal(guideArtwork("../other"),undefined);
});
