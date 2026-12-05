// Product identity is based on identifying title words, not guide tags, seller copy,
// generated use-case labels, or historical prices/reviews. Uncertain matches stay empty.
export type ProductIdentity={kind:string;name:string;description:string;check:string};
type Rule={kind:string;pattern:RegExp;exclude?:RegExp;name:string;description:string;check:string};
const rules:Rule[]=[
 {kind:"stickers",pattern:/\bstickers?\b|\bdecals?\b/i,name:"Book-themed stickers",description:"A decorative gift for someone who enjoys personalizing belongings.",check:"Check the intended surface, adhesive and actual set contents."},
 {kind:"reading-journal",pattern:/\b(?:reading|book)\s+(?:journal|log|tracker|planner)\b|\bjournal\s+for\s+(?:book|reading)/i,exclude:/\b(?:stickers?|decals?|covers?|inserts?)\b/i,name:"Reading journal",description:"For a reader who likes keeping a record of books and thoughts.",check:"Check the page layout, size and whether it is dated."},
 {kind:"bookmark",pattern:/\bbookmarks?\b|\bpage markers?\b/i,exclude:/\b(?:stickers?|decals?)\b/i,name:"Bookmark",description:"A small gift that does not require guessing someone's next book.",check:"Check thickness and how it attaches to the page."},
 {kind:"neck-light",pattern:/\b(?:neck|wearable)\s+(?:reading\s+|book\s+)?light/i,name:"Wearable reading light",description:"An alternative to attaching a light directly to the book.",check:"Check weight, brightness settings and charging."},
 {kind:"book-light",pattern:/\b(?:book|reading)\s+lights?\b|\b(?:clip[- ]on|clip[- ]?on)\s+(?:book\s+|reading\s+)?(?:lamp|light)\b/i,exclude:/\b(?:replacement|charger|cable only|case only)\b/i,name:"Book light",description:"A directed light is worth considering for reading after dark.",check:"Check beam placement, attachment and charging requirements."},
 {kind:"desk-lamp",pattern:/\b(?:desk|table)\s+lamps?\b/i,name:"Desk lamp",description:"For reading or working at a fixed surface.",check:"Check footprint, power supply and adjustable light settings."},
 {kind:"page-holder",pattern:/\b(?:thumb|page|book)\s+(?:page\s+)?holder\b|\bthumb\s+ring\b|\bbook stand\b/i,name:"Page holder",description:"An option for readers who want help holding a book open.",check:"Check the opening and the book size it can accommodate."},
 {kind:"annotation",pattern:/\b(?:annotation|annotating|page tabs?|sticky tabs?|highlighters?|index tabs?)\b/i,name:"Reading annotation supplies",description:"For someone who marks passages and returns to them later.",check:"Check adhesive, ink and suitability for the paper."},
 {kind:"writing",pattern:/\b(?:pens?|pencils?|notebooks?|memo pads?|sticky notes?|notepads?|stationery)\b/i,exclude:/\b(?:pen holders?|pencil cases?|sarcastic|disgusting|offensive|stickers?)\b/i,name:"Writing supplies",description:"A practical idea for a person who takes notes on paper.",check:"Check quantity, size and whether the design suits the recipient."},
 {kind:"cable-organizer",pattern:/\b(?:cable|cord)\s+(?:organizers?|holders?|clips?|ties?|management)\b/i,name:"Cable organizer",description:"For a desk where charging leads tend to get in the way.",check:"Check cable diameter, mounting method and surface compatibility."},
 {kind:"coaster",pattern:/\bcoasters?\b/i,exclude:/\b(?:roller coaster|coaster mold)\b/i,name:"Coasters",description:"A small tabletop accessory for someone who regularly uses mugs or glasses.",check:"Check diameter, set quantity and cleaning instructions."},
 {kind:"incense-holder",pattern:/\bincense\b.*\b(?:holders?|burners?|trays?|boxes?)\b|\b(?:holders?|burners?)\b.*\bincense\b/i,name:"Incense holder",description:"For a recipient who already uses incense and needs an appropriate holder.",check:"Confirm the supported incense format and heat suitability; never leave burning incense unattended."},
 {kind:"charm",pattern:/\b(?:keychains?|key rings?|keyrings?|bag charms?|bag pendants?|backpack pendants?)\b/i,name:"Bag charm",description:"A small decorative accent for personalizing a bag or keys.",check:"Check the dimensions, attachment and small-parts warnings."},
 {kind:"crochet-keepsake",pattern:/\b(?:crochet|crocheted|knitted)\b.*\b(?:animal|frog|turtle|bear|duck|potato|pickle|avocado|cat|dog|positive|gift)\b/i,exclude:/\b(?:kit|pattern|supplies|hook|yarn)\b/i,name:"Crochet keepsake",description:"A small personal gesture rather than a practical everyday tool.",check:"Check the exact message, size and attached small parts."},
 {kind:"card-game",pattern:/\b(?:card games?|playing cards|poker cards|card decks?|monopoly deal|sunny day sardines|trivia game)\b/i,exclude:/\b(?:card holders?|card sleeves?|storage case|replacement cards?)\b/i,name:"Card game",description:"For someone who enjoys a shared activity with little setup.",check:"Check the player count, age guidance and rules."},
 {kind:"mechanical-puzzle",pattern:/\b(?:metal|wire|disentanglement|disentangle|ring)\b.*\b(?:puzzles?|brain\s?teasers?)\b|\b(?:puzzles?|brain\s?teasers?)\b.*\b(?:metal|wire|disentangle|ring)\b/i,name:"Mechanical puzzle",description:"A hands-on challenge for someone who enjoys figuring out mechanisms.",check:"Check the difficulty, reset method and age guidance."},
 {kind:"twist-puzzle",pattern:/\b(?:cube puzzle|puzzle cube|twist(?:ing)? puzzle|rubik|speed cube|speedcube)\b/i,name:"Twist puzzle",description:"A repeatable challenge for someone who enjoys practicing a solution.",check:"Check the mechanism, size and age guidance."},
 {kind:"sliding-puzzle",pattern:/\b(?:sliding|slide|tile)\s+puzzles?\b/i,name:"Sliding puzzle",description:"A compact challenge that can be reset and tried again.",check:"Check the number of pieces and how the puzzle resets."},
 {kind:"assembly-puzzle",pattern:/\b(?:wooden|wood|tangram|assembly)\b.*\b(?:puzzle|brain\s?teaser)\b|\btangram\b/i,name:"Assembly puzzle",description:"For a person who likes fitting shapes together.",check:"Check the finished size, pieces and difficulty."},
 {kind:"logic-puzzle",pattern:/\b(?:logic puzzles?|riddles?|brain\s?teaser cards?|puzzle cards?)\b/i,name:"Logic puzzle",description:"A small thinking challenge rather than another decorative object.",check:"Check the difficulty, language and answer format."},
 {kind:"building-set",pattern:/\b(?:lego|building blocks?|building bricks?|building sets?|brick sets?|brick kit)\b/i,exclude:/\b(?:display cases?|stickers?|replacement parts?|storage boxes?)\b/i,name:"Building set",description:"A gift of a hands-on activity for someone who likes making things.",check:"Check age guidance, piece count and included parts."},
 {kind:"craft-kit",pattern:/\b(?:crochet|embroidery|cross[- ]stitch|watercolou?r|paint(?:ing)?|knitting|felt|origami|bead|craft)\b.*\b(?:kits?|sets?|supplies)\b|\b(?:kits?|sets?)\b.*\b(?:crochet|embroidery|cross[- ]stitch|watercolou?r|paint|knitting|felt|origami|bead|craft)\b/i,exclude:/\b(?:finished|keychains?|bag charms?)\b/i,name:"Craft kit",description:"An activity for someone who enjoys making things in their own time.",check:"Check the tools and materials included and the intended skill level."},
 {kind:"sensory",pattern:/\b(?:needoh|nee doh|stress balls?|fidget|squeeze toys?|sensory toys?)\b/i,name:"Tactile toy",description:"For someone who enjoys a small hands-on activity during a break.",check:"Check material, age guidance, texture and cleaning instructions."},
 {kind:"phone-case",pattern:/\b(?:iphone|phone)\b.*\b(?:cases?|covers?|wallets?)\b|\b(?:cases?|covers?)\b.*\biphone\b/i,name:"Phone case",description:"Choose according to the exact device and everyday carrying habits.",check:"Confirm model compatibility, camera clearance and charging requirements."}
];
function tidy(value:string){return value.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();}
export function identityRule(title:string){return rules.find(r=>r.pattern.test(title)&&!r.exclude?.test(title));}
export function conciseListingName(title:string,fallback:string){
 let s=tidy(title).replace(/^(?:(?:men|women|unisex|kids|adult|super|cute|new|funny|novelty)\s+)+/i,"").replace(/\b(?:best seller|amazon['’]s choice|limited time deal|free shipping|\d+% off)\b/gi,"").replace(/\s+/g," ").trim();
 // Preserve model and identifying words; discard long keyword tails.
 const first=s.split(/[|,;]/)[0]?.trim();if(first&&first.length>=12)s=first;
 s=s.replace(/\s+(?:for (?:men|women|boys|girls|adults|kids|teens|friends|family|christmas|birthday|stocking stuffers)\b.*)$/i,"").trim();
 if(s.length>72){const cut=s.slice(0,72).lastIndexOf(" ");s=s.slice(0,cut>=20?cut:72).trim();}
 return s.replace(/[,;|:–—.…]+$/,"").trim()||fallback;
}
export function productIdentity(title:string,fallback:string):ProductIdentity {
 const raw=tidy(title);const r=identityRule(raw);
 let name=conciseListingName(raw,fallback);
 if(r?.kind==="charm"){
 const animal=raw.match(/\b(cat|otter|bear|rabbit|bunny|dog|duck|frog|turtle|panda|fox)\b/i)?.[0];
 const motif=animal?animal[0].toUpperCase()+animal.slice(1).toLowerCase():"";
 if(motif)name=(/\b(?:plush|fluffy)\b/i.test(raw)?"Plush ":/\bsoft\b/i.test(raw)?"Soft ":"")+motif+" charm";
 else if(/\b(?:pom[- ]?pom)\b/i.test(raw))name="Pom-pom bag charm";
 }
 if(r?.kind==="stickers"&&!/\b(?:book|kindle|reading)\b/i.test(raw))name=conciseListingName(raw,"Decorative stickers");
 if(r?.kind==="stickers")return {kind:r.kind,name,description:"A decorative accessory, not a notebook or reading journal.",check:r.check};
 return {kind:r?.kind||"unclassified",name,description:r?.description||"A curated listing to consider alongside the other options in this guide.",check:r?.check||"Check the exact variant, included items and suitability on the retailer page."};
}
export type Matchable={name:string;type:string;kind?:string};
// Explicit identity gates for roles that are especially prone to false matches.
const angleKinds:Record<string,string[]>={
 "Night reading":["book-light","neck-light"],"One-handed reading":["page-holder"],"Keeping a place":["bookmark"],"Active reading":["annotation"],"Reading records":["reading-journal"],
 "Bedside reading":["book-light"],"Hands-free reading":["neck-light"],"Desk reading":["desk-lamp"],"Page support":["page-holder"],
 "Display building":["building-set"],"Vehicle play":["building-set"],"Character building":["building-set"],"Open-ended building":["building-set"],"Portable project":["building-set"],
 "Slow return":["sensory"],"Soft squeeze":["sensory"],"Textured feel":["sensory"],"Stretch play":["sensory"],"Pocket carry":["sensory"],
 "Mechanical challenge":["mechanical-puzzle"],"Twist challenge":["twist-puzzle"],"Sliding challenge":["sliding-puzzle"],"Logic problems":["logic-puzzle"],"Assembly challenge":["assembly-puzzle"],
 "Classic card play":["card-game"],"Conversation and humor":["card-game"],"Two-player play":["card-game"],"Strategy":["card-game"],"Quick group play":["card-game"],
 "Crochet":["craft-kit"],"Embroidery":["craft-kit"],"Watercolor":["craft-kit"],"Other needlework":["craft-kit"],"Paper or bead craft":["craft-kit"],
 "Cable management":["cable-organizer"],"Writing":["writing"],"Quiet fidget":["sensory"],
 "Animal keepsake":["crochet-keepsake"],"Food novelty":["crochet-keepsake"],"Encouragement":["crochet-keepsake"],"Desk display":["crochet-keepsake"],"Personal gesture":["crochet-keepsake"],
 "Woven cotton":["coaster"],"Braided texture":["coaster"],"Coaster storage":["coaster"],"Round glass base":["coaster"],"Alternate shape":["coaster"],
 "Stick incense":["incense-holder"],"Cone incense":["incense-holder"],"Enclosed ash collection":["incense-holder"],"Vertical stick holder":["incense-holder"],"Multi-format holder":["incense-holder"],
 "Initial charm":["charm"],"Name charm":["charm"],"Decorative charm":["charm"],"Clip-on accessory":["charm"],"Key ring accessory":["charm"],"Animal charm":["charm"],"Soft texture":["charm"],"Clip-on charm":["charm"],"Key ring":["charm"],"Miniature charm":["charm"],
 "Slim carry":["phone-case"],"Hinge coverage":["phone-case"],"Rugged cover":["phone-case"],"Stand function":["phone-case"],"Magnetic accessories":["phone-case"],"Folio wallet":["phone-case"],"Rear card storage":["phone-case"],"Magnetic wallet":["phone-case"],"Viewing stand":["phone-case"],"Leather finish":["phone-case"]
};
export function identityKind(p:Matchable){return p.kind||identityRule(p.name)?.kind||"unclassified";}
export function matchesProductAngle(p:Matchable,label:string,pattern:string){
 const kind=identityKind(p);const required=angleKinds[label];
 if(required&&!required.includes(kind))return false;
 // Do not let an inferred use-case or broad category supply a match.
 if(label==="Reading records")return kind==="reading-journal";
 if(label==="Keeping a place")return kind==="bookmark";
 if(label==="One-handed reading"||label==="Page support")return kind==="page-holder";
 if(label==="Night reading"||label==="Bedside reading"||label==="Hands-free reading"||label==="Desk reading")return !!required?.includes(kind);
 if(label==="Active reading"||label==="Writing"||label==="Cable management")return !!required?.includes(kind);
 if(["Mechanical challenge","Twist challenge","Sliding challenge","Logic problems","Assembly challenge"].includes(label))return !!required?.includes(kind);
 // Ambiguous material alone doesn't establish format or a specific feature.
 const strict:Record<string,string>={"Cone incense":"\\bcone\\b","Stick incense":"\\bsticks?\\b|\\bboat\\b","Slow return":"\\bslow[- ]?(?:return|rise)\\b|\\bnice cube\\b|\\bdream drop\\b","Clip-on charm":"\\bclip[- ]on\\b|\\bcarabiner\\b|\\bclasp\\b","Name charm":"\\bname\\b|\\bengraved\\b","Open-ended building":"\\bclassic\\b|\\bbrick box\\b|\\bassortment\\b","Quick group play":"\\bparty game\\b|\\bfamily game\\b|\\bmatching game\\b|\\bspeed game\\b","Organization":"\\b(?:desk|pen|pencil)\\s+(?:organizer|holder|tray)\\b","Drink accessory":"\\bcoasters?\\b|\\bmugs?\\b"};
 return new RegExp(strict[label]||"\\b(?:"+pattern.replace(/weav\b/g,"weav(?:e|es|ing)")+")\\b","i").test(p.name);
}
export function matchesBundleRole(p:Matchable,label:string){
 const kind=identityKind(p);
 const roles:Record<string,string[]>={"Reading light":["book-light","neck-light"],"Bookmark":["bookmark"],"Reading journal":["reading-journal"],"Coaster":["coaster"],"Writing supplies":["writing"],"Cable organizer":["cable-organizer"],"Card game":["card-game"],"Mechanical puzzle":["mechanical-puzzle"],"Pocket puzzle":["twist-puzzle","sliding-puzzle","assembly-puzzle","logic-puzzle"],"Small craft kit":["craft-kit"],"Small building project":["building-set"]};
 return roles[label]?.includes(kind)??false;
}
