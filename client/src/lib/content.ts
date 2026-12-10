/**
 * Loads published articles from /content/articles/<slug>/article.json at build time.
 * Adding an article = adding a folder; no code changes needed.
 */
import type { Article } from "@shared/articles";
import { sortArticles } from "@shared/articles";
import {
  Activity, Baby, Bone, Brain, Eye, HeartPulse, Microscope, Pill, Scissors,
  Stethoscope, Syringe, Users, Radiation, Ear, Smile, Globe2, type LucideIcon,
} from "lucide-react";

const modules = import.meta.glob<Article>("../../../content/articles/*/article.json", {
  eager: true,
  import: "default",
});

export const ARTICLES: Article[] = sortArticles(
  Object.values(modules).filter((a) => a && (a.status === "published" || a.status === "retracted")),
);

export const findArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);

export interface Specialty {
  name: string;
  icon: LucideIcon;
}

/** Specialties shown for browsing. Articles may use any specialty string; these are the headline ones. */
export const SPECIALTIES: Specialty[] = [
  { name: "Internal Medicine", icon: Stethoscope },
  { name: "General Surgery", icon: Scissors },
  { name: "Global & Public Health", icon: Globe2 },
  { name: "Community Medicine", icon: Users },
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology & Neurosurgery", icon: Brain },
  { name: "Orthopaedics", icon: Bone },
  { name: "Obstetrics & Gynaecology", icon: Activity },
  { name: "Paediatrics", icon: Baby },
  { name: "Ophthalmology", icon: Eye },
  { name: "ENT", icon: Ear },
  { name: "Anaesthesiology & Critical Care", icon: Syringe },
  { name: "Radiology & Oncology", icon: Radiation },
  { name: "Pharmacology", icon: Pill },
  { name: "Pathology & Microbiology", icon: Microscope },
  { name: "Dentistry & Oral Surgery", icon: Smile },
];
