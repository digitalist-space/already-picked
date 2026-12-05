import {seasonalCollection} from "./shoppingGrowth.ts";
import {EDITORIAL_GUIDES} from "./guideEditorial.ts";
const copy=[
 ["A fresh start, one small thing at a time","Useful little upgrades for the routines you want to keep."],
 ["Little ways to show you care","Personal gifts that don't need a big budget."],
 ["Make room for a little change","Considered gifts for a more comfortable everyday space."],
 ["An afternoon worth making time for","Small creative projects and satisfying things to do."],
 ["Gifts that feel personal","Thoughtful ideas for the people you know best."],
 ["For the things they already love","A few practical ways to make someone's favorite hobby more enjoyable."],
 ["Something to take along","Compact gifts for journeys, quiet breaks and time with friends."],
 ["Small projects, good company","Creative ideas for the long afternoons of summer."],
 ["Back to the good routines","Simple, useful accessories for desks, books and bags."],
 ["Make the evenings a little cozier","Books, games and creative activities for time indoors."],
 ["Start with the person, not the shopping list","Get a head start on thoughtful gifts without stretching your budget."],
 ["Little gifts that make a big impression","Thoughtful ideas for the people on your list, without stretching your budget."]
] as const;
export function editorialEdition(date:Date){
 const month=date.getUTCMonth();const [headline,deck]=copy[month];const {slugs}=seasonalCollection(date);
 const lead=slugs[0];return {label:new Intl.DateTimeFormat("en-US",{month:"long",timeZone:"UTC"}).format(date)+" edit",headline,deck,lead,slugs:slugs.filter(s=>Object.hasOwn(EDITORIAL_GUIDES,s))};
}
