import type { Metadata } from "next";
import { AcademicWorkflow } from "@/components/academic-workflow";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Akademik Onay & AKTS" };
export default function AcademicPage() { return <main><SiteHeader /><div className="feature-page-shell"><AcademicWorkflow /></div></main>; }
