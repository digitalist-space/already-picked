import type {Metadata} from "next";import EditorialAdmin from "@/components/EditorialAdmin";
export const metadata:Metadata={title:"Editorial administration",robots:{index:false,follow:false}};
export default function Page(){return <div className="catalog-page"><div className="catalog-heading"><h1>Editorial dashboard</h1><p>Review guide coverage, product evidence and editorial drafts.</p></div><EditorialAdmin/></div>;}
