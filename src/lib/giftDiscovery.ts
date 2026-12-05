import {matchesProductAngle} from "./productIdentity.ts";
import newGuides from "../../data/editorial-new-guides.json" with {type:"json"};
import overrides from "../../data/editorial-overrides.json" with {type:"json"};
import {validateOverride,validateNewGuide} from "./editorialDraft.ts";
import { EDITORIAL_GUIDES } from "./guideEditorial.ts";
import type { CuratedPick } from "./curatedPublic.ts";

export const recipients = ["Anyone","Partner","Friend","Coworker","Parent","Child"] as const;
export const occasions = ["Any occasion","Christmas","Birthday","Secret Santa","Thank you","Housewarming","Just because"] as const;
export const interests = ["Anything","Reading","Games","Crafts","Home & Decor","Technology","Desk & Work","Accessories"] as const;
export const budgets = [5,10,15,20,25] as const;
export type GiftCriteria = {recipient:string; occasion:string; interest:string; budget:number|null};
type GuideIntent = {budget:number|null; interests:string[]; recipients:string[]; occasions:string[]; criteria:string[]; angles: [string,string,string][]};
const intent = (budget:number|null, interests:string[], recipients:string[], occasions:string[], criteria:string[], angles:[string,string,string][]):GuideIntent=>({budget,interests,recipients,occasions,criteria,angles});
export const GUIDE_INTENT:Record<string,GuideIntent> = {
 "book-lover-gifts-and-reading-accessories-under-15":intent(15,["Reading"],["Partner","Friend","Coworker","Parent"],["Christmas","Birthday","Secret Santa","Thank you","Just because"],["Weight","Charging method","Brightness settings","Battery runtime","Book compatibility"],[
 ["Night reading","book light|reading light|clip.on|lamp","A directed light is useful for someone reading after dark; verify brightness and charging."],
 ["One-handed reading","page holder|thumb holder|thumb ring","A page holder frees a hand; check opening size and book thickness."],
 ["Keeping a place","bookmark|page marker","A bookmark is a simple option without guessing the recipient's favorite author."],
 ["Active reading","annotation|sticky|tabs|highlighter","Annotation supplies suit readers who revisit passages; check adhesive and paper suitability."],
 ["Reading records","journal|tracker|reading log","A journal suits readers who already enjoy tracking their books."]]),
 "reading-lights-and-book-accessories":intent(null,["Reading","Desk & Work"],["Partner","Friend","Parent","Coworker"],["Birthday","Christmas","Just because"],["Weight","Charging method","Brightness settings","Battery runtime","Mounting method"],[
 ["Bedside reading","clip.on|book light","A clip-mounted light can illuminate a page without lighting the room."],
 ["Hands-free reading","neck|wearable","A wearable light avoids clipping anything to the book."],
 ["Desk reading","desk lamp|table lamp|standing","A fixed lamp is useful for larger reading surfaces."],
 ["Keeping a place","bookmark","A small marker suits readers who switch between books."],
 ["Page support","page holder|book stand","A holder can make a book easier to keep open."]]),
 "small-lego-and-creative-gifts-under-20":intent(20,["Crafts","Games"],["Child","Friend","Partner","Parent"],["Christmas","Birthday","Just because"],["Recommended age","Piece count","Build complexity","Finished size","Rebuild potential"],[
 ["Display building","flower|botanical|display|architecture","A display-oriented build suits someone who enjoys a finished object."],
 ["Vehicle play","car|truck|train|vehicle|racer","A vehicle build suits someone who likes movement or imaginative play."],
 ["Character building","character|animal|figure|dragon|creature","Choose a subject the recipient recognizes and likes."],
 ["Open-ended building","creative|classic|brick box|assortment","Loose bricks can be rebuilt into different designs."],
 ["Portable project","mini|micro|polybag|keychain","A compact project is easier to carry; check piece size and age guidance."]]),
 "needoh-sensory-toys-under-25":intent(25,["Games","Desk & Work"],["Friend","Coworker","Parent"],["Christmas","Birthday","Secret Santa","Just because"],["Texture","Squeeze resistance","Size","Cleaning instructions","Age guidance"],[
 ["Slow return","cube|nice cube|dream drop","A slow-return shape suits someone who enjoys deliberate squeezing."],
 ["Soft squeeze","ball|stress ball|squeeze","A soft shape is a simple tactile option."],
 ["Textured feel","texture|groovy|spiky|knobby","Surface texture changes the tactile experience."],
 ["Stretch play","stretch|noodle|string","Stretching offers a different movement from squeezing."],
 ["Pocket carry","mini|tiny|teenie|small","Check actual size and age guidance for portable use."]]),
 "small-puzzles-and-brainteasers-under-10":intent(10,["Games","Desk & Work"],["Friend","Coworker","Parent","Child"],["Christmas","Birthday","Secret Santa","Just because"],["Puzzle mechanism","Difficulty","Reset method","Piece count","Age guidance"],[
 ["Mechanical challenge","metal|wire|disentangle|ring","A mechanical puzzle can be attempted without lengthy instructions."],
 ["Twist challenge","cube|twist|rotation","Twist puzzles reward repeat practice."],
 ["Sliding challenge","slide|sliding|tile","Sliding puzzles suit short, resettable challenges."],
 ["Logic problems","logic|card|riddle|brain teaser|brainteaser","A problem-based challenge offers a different kind of thinking."],
 ["Assembly challenge","wood|wooden|tangram|assembly","An assembly puzzle suits someone who enjoys fitting shapes together."]]),
 "compact-card-and-party-games-under-10-stocking-stuffers":intent(10,["Games"],["Partner","Friend","Coworker","Parent","Child"],["Christmas","Birthday","Secret Santa","Just because"],["Player count","Recommended age","Playing time","Complexity","Language requirements"],[
 ["Classic card play","playing cards|poker|standard deck|card deck","A standard deck supports familiar games and varied player groups."],
 ["Conversation and humor","joke|prompt|conversation|trivia|question","Prompt cards suit a group looking for low-setup interaction."],
 ["Two-player play","two.player|2.player|couple|duel","A two-player title is worth checking for regular play with a partner."],
 ["Strategy","monopoly|strategy|deal|tactical","A decision-driven game can reward repeated play."],
 ["Quick group play","party|family|matching|speed","A quick group game can work when people have limited time."]]),
 "mini-craft-kits-crochet-embroidery-watercolor-under-25":intent(25,["Crafts"],["Partner","Friend","Parent","Child"],["Christmas","Birthday","Thank you","Just because"],["Skill level","Included tools","Materials","Project size","Estimated completion time"],[
 ["Crochet","crochet|amigurumi","Crochet suits someone who likes repetitive, hands-on building."],
 ["Embroidery","embroidery|cross.stitch","Embroidery suits someone who enjoys following a visible pattern."],
 ["Watercolor","watercolor|watercolour|paint","Painting suits someone who likes experimenting with color."],
 ["Other needlework","knitting|needle|felt","Needlework offers an alternative project style; check tools and age."],
 ["Paper or bead craft","paper|origami|bead","Small projects can be convenient for short creative sessions."]]),
 "desk-and-coworker-stocking-stuffers-under-15":intent(15,["Desk & Work","Technology"],["Coworker","Friend","Parent"],["Christmas","Secret Santa","Thank you","Birthday","Just because"],["Desk footprint","Power requirements","Noise","Attachment method","Portability"],[
 ["Cable management","cable|cord|clip","Cable accessories suit a desk with frequently tangled charging leads."],
 ["Writing","pen|pencil|note|stationery","Writing supplies suit people who make physical notes."],
 ["Organization","organizer|holder|tray","An organizer is useful when supplies take up working space."],
 ["Quiet fidget","fidget|stress|sensory","A small tactile item may suit a quiet personal break."],
 ["Drink accessory","mug|coaster|cup","A drink accessory suits a permanent desk; check workplace rules."]]),
 "handmade-crochet-animals-positivity-under-5":intent(5,["Accessories","Desk & Work"],["Friend","Coworker","Partner","Parent"],["Christmas","Secret Santa","Thank you","Just because","Birthday"],["Dimensions","Material","Message","Packaging","Small parts"],[
 ["Animal keepsake","turtle|frog|bear|duck|dog|cat|animal","A familiar animal can make a small gesture feel personal."],
 ["Food novelty","pickle|potato|avocado|fruit","Food-shaped novelty gifts suit someone with a matching sense of humor."],
 ["Encouragement","positive|support|encourage|affirmation","A message can be more meaningful than the object itself."],
 ["Desk display","desk|ornament|figurine","A miniature is easier to place on a small desk."],
 ["Personal gesture","heart|love|thank","Choose wording that fits the relationship."]]),
 "handmade-natural-cotton-coasters-under-10":intent(10,["Home & Decor","Desk & Work"],["Friend","Parent","Coworker","Partner"],["Housewarming","Christmas","Thank you","Secret Santa","Birthday"],["Diameter","Material","Set quantity","Cleaning method","Moisture protection"],[
 ["Woven cotton","cotton|woven|weav","A woven surface can absorb condensation; check care instructions."],
 ["Braided texture","braid|macrame|crochet","A textured coaster can complement a casual tabletop."],
 ["Coaster storage","holder|rack|stand","A holder helps keep multiple coasters together."],
 ["Round glass base","round|circle","A round coaster fits many common mug and glass shapes."],
 ["Alternate shape","square|hexagon|flower","Consider shape and base size before choosing."]]),
 "incense-holders-made-with-natural-materials-under-10":intent(10,["Home & Decor"],["Friend","Parent","Partner"],["Housewarming","Birthday","Christmas","Just because"],["Incense format","Material","Heat suitability","Ash collection","Cleaning access"],[
 ["Stick incense","stick|boat|tray|wood|bamboo","A long tray should catch ash along the length of a stick."],
 ["Cone incense","cone|ceramic|stone","Only use a holder intended for the concentrated heat of cones."],
 ["Enclosed ash collection","box|enclosed|coffin","An enclosed holder may collect ash in one place; verify ventilation."],
 ["Vertical stick holder","vertical|standing|upright","An upright holder saves length but needs a wide ash-catching base."],
 ["Multi-format holder","multi|combination|dual","Check which incense formats are expressly supported."]]),
 "customizable-cutest-bag-charms-under-10":intent(10,["Accessories"],["Friend","Partner","Parent","Coworker"],["Birthday","Christmas","Thank you","Secret Santa","Just because"],["Customization options","Attachment type","Dimensions","Material","Personalization lead time"],[
 ["Initial charm","initial|letter|alphabet","A single initial adds a personal detail without a long inscription."],
 ["Name charm","name|engraved|personalized|custom","Check spelling and production time before placing a custom order."],
 ["Decorative charm","heart|flower|bow|star","A simple motif is useful when the recipient's preferences are known."],
 ["Clip-on accessory","clip|clasp|carabiner","A clip is convenient for switching bags."],
 ["Key ring accessory","keychain|key ring","Check the attachment size and weight for everyday carry."]]),
 "best-iphone-duo-cases":intent(null,["Technology","Accessories"],["Partner","Friend","Parent"],["Birthday","Christmas","Just because"],["Exact phone model","Hinge clearance","Material","Thickness","Charging compatibility"],[
 ["Slim carry","slim|thin|lightweight","A slim design is worth considering for pocket carry."],
 ["Hinge coverage","hinge|fold|foldable","Verify that the hinge can move freely with the case fitted."],
 ["Rugged cover","rugged|shock|heavy duty","A thicker cover may prioritize coverage over pocket comfort."],
 ["Stand function","stand|kickstand","A stand can be useful for desk viewing; check stability."],
 ["Magnetic accessories","magnetic|magsafe","Confirm charger and mount compatibility for the exact model."]]),
 "wallet-style-iphone-17-leather-cases-for-men":intent(null,["Technology","Accessories"],["Partner","Friend","Parent"],["Birthday","Christmas","Just because"],["Exact phone model","Card capacity","Material","Thickness","Charging compatibility"],[
 ["Folio wallet","folio|flip|cover","A folio can cover the display and keep cards together."],
 ["Rear card storage","card slot|card holder|wallet","A rear wallet may reduce the need for a separate card holder."],
 ["Magnetic wallet","magnetic|magsafe|detachable","A detachable design can be useful when switching between charging and carrying cards."],
 ["Viewing stand","stand|kickstand","A stand can make hands-free viewing easier."],
 ["Leather finish","leather|pu|faux","Check the stated material and construction rather than assuming genuine leather."]]),
 "plush-soft-fluffy-keychain-charms-for-bags-under-5":intent(5,["Accessories"],["Partner","Friend","Coworker","Parent"],["Christmas","Birthday","Secret Santa","Thank you","Just because"],["Dimensions","Attachment type","Material","Care instructions","Small parts"],[
 ["Animal charm","bear|rabbit|cat|dog|animal|duck|bunny","Choose a character the recipient likes."],
 ["Soft texture","pom|fluffy|fuzzy|fur","Texture can be a simple accent without a character design."],
 ["Clip-on charm","clip|clasp|carabiner","A clip makes it easier to swap accessories."],
 ["Key ring","keychain|key ring|keyring","Check attachment strength and size for carrying keys."],
 ["Miniature charm","mini|small|tiny","A compact charm is less likely to obstruct bag zippers."]]),
};
for(const [slug,raw] of Object.entries(newGuides)){const d=validateNewGuide(raw);if(d.slug!==slug||Object.hasOwn(GUIDE_INTENT,slug))throw Error("Duplicate intent: "+slug);GUIDE_INTENT[slug]=d.intent;}
for(const [slug,raw] of Object.entries(overrides)){if(!Object.hasOwn(GUIDE_INTENT,slug))continue;const draft=validateOverride(raw);if(draft.budget!==undefined)GUIDE_INTENT[slug].budget=draft.budget;for(const key of ["recipients","interests","occasions"] as const)if(draft[key])GUIDE_INTENT[slug][key]=draft[key];}
export function matchesIntent(slug:string, criteria:GiftCriteria):boolean {
 const i=GUIDE_INTENT[slug]; if(!i)return false;
 return (criteria.budget===null || (i.budget!==null&&i.budget<=criteria.budget))
 && (criteria.recipient==="Anyone"||i.recipients.includes(criteria.recipient))
 && (criteria.occasion==="Any occasion"||i.occasions.includes(criteria.occasion))
 && (criteria.interest==="Anything"||i.interests.includes(criteria.interest));
}
export function findGifts(criteria:GiftCriteria){
 return Object.entries(GUIDE_INTENT).filter(([slug])=>matchesIntent(slug,criteria)).sort((a,b)=>(b[1].budget??-1)-(a[1].budget??-1)||a[0].localeCompare(b[0])).map(([slug,info])=>({slug,title:EDITORIAL_GUIDES[slug].title,description:EDITORIAL_GUIDES[slug].intro,budget:info.budget}));
}
export function relatedGuideSlugs(slug:string):string[]{
 const current=GUIDE_INTENT[slug]; if(!current)return [];
 return Object.entries(GUIDE_INTENT).filter(([s])=>s!==slug).map(([s,i])=>({slug:s,score:i.interests.filter(x=>current.interests.includes(x)).length*5+i.recipients.filter(x=>current.recipients.includes(x)).length+(i.budget===current.budget?2:0)})).sort((a,b)=>b.score-a.score||a.slug.localeCompare(b.slug)).slice(0,3).map(x=>x.slug);
}
export function primaryPicks(slug:string,picks:CuratedPick[]){
 const chosen:{pick:CuratedPick;label:string;reason:string}[]=[];
 for(const [label,pattern,reason] of GUIDE_INTENT[slug]?.angles||[]){
  const pick=picks.find(p=>!chosen.some(c=>c.pick.id===p.id)&&matchesProductAngle(p,label,pattern));
  if(pick)chosen.push({pick,label,reason});
 }
 return chosen;
}
export function comparisonCriteria(slugs:string[]):string[]{
 const unique=[...new Set(slugs)].filter(s=>GUIDE_INTENT[s]);
 if(!unique.length)return [];
 // Same guide: category-specific. Mixed categories: only shared criteria.
 return GUIDE_INTENT[unique[0]].criteria.filter(c=>unique.every(s=>GUIDE_INTENT[s].criteria.includes(c)));
}
