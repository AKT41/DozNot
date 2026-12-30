import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  coverImage?: string;
  coverAlt?: string;
  keywords: string[];
  faqs: GuideFaqItem[];
}

export interface GuideArticle extends GuideMeta {
  content: string;
}

const GUIDES_DIR = path.join(process.cwd(), "content", "rehber");

function parseGuideFile(filename: string): GuideArticle {
  const fullPath = path.join(GUIDES_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const slug = filename.replace(/\.md$/, "");

  const faqs = Array.isArray(data.faqs)
    ? data.faqs.filter(
        (item): item is GuideFaqItem =>
          Boolean(item) &&
          typeof item.question === "string" &&
          typeof item.answer === "string"
      )
    : [];

  const keywords = Array.isArray(data.keywords)
    ? data.keywords.filter((k): k is string => typeof k === "string")
    : [];

  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    description: typeof data.description === "string" ? data.description : "",
    category: typeof data.category === "string" ? data.category : "Rehber",
    publishedAt:
      typeof data.publishedAt === "string" ? data.publishedAt : "2026-12-29",
    updatedAt:
      typeof data.updatedAt === "string" ? data.updatedAt : "2026-12-29",
    readingMinutes:
      typeof data.readingMinutes === "number" ? data.readingMinutes : 5,
    coverImage:
      typeof data.coverImage === "string" ? data.coverImage : undefined,
    coverAlt: typeof data.coverAlt === "string" ? data.coverAlt : undefined,
    keywords,
    faqs,
    content,
  };
}

export function getAllGuides(): GuideMeta[] {
  if (!fs.existsSync(GUIDES_DIR)) return [];
  const files = fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"));

  return files
    .map((file) => {
      const { content: _content, ...meta } = parseGuideFile(file);
      void _content;
      return meta;
    })
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function getGuideBySlug(slug: string): GuideArticle | null {
  const safeSlug = slug.replace(/[^a-zA-Z0-9-_]/g, "");
  const filePath = path.join(GUIDES_DIR, `${safeSlug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return parseGuideFile(`${safeSlug}.md`);
}

export function formatTurkishDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
