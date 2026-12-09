
export interface TagItem {
  label: string;
  slug?: string;
  href?: string;
  count?: number;
}

export interface NavItem {
  title: string;
  href: string;
  section?: string;
  active?: boolean;
  external?: boolean;
}

export interface ArchiveMonth {
  key: string;
  count: number;
}

export interface GraphPost {
  title: string;
  permalink: string;
  tags: string[];
}

export interface GraphData {
  posts: GraphPost[];
  tagLinks: Record<string, string>;
  focusTags?: string[];
}

export interface InfrastructureNode {
  type: "dir" | "file";
  name: string;
  children?: InfrastructureNode[];
  url?: string;
  content?: string;
}

export interface ShellPage {
  section?: string;
  kind?: string;
  layout?: "default" | "books" | "photography" | "quotes" | "not-found";
  sourcePath?: string | null;
  canonical?: string | null;
  socialImage?: string | null;
  noindex?: boolean;
  isHome?: boolean;
  updatedAt?: string | Date | null;
  graphData?: GraphData | null;
  infrastructureTree?: InfrastructureNode | null;
}

export interface ContentListItem {
  title: string;
  href: string;
  date?: string | Date | null;
  summary?: string | null;
  summaryHtml?: string | null;
  essay?: boolean;
  technical?: boolean;
  featured?: boolean;
  tags?: TagItem[];
  section?: string;
  draft?: boolean;
  hidden?: boolean;
  image?: string | null;
  thumbnail?: string | null;
  imageAlt?: string | null;
  caption?: string | null;
  imageCount?: number;
  width?: number;
  height?: number;
}

export interface QuoteRecord {
  text: string;
  author: string;
  source?: string | null;
  year?: string | null;
  page?: string | null;
}

export interface QuoteItem extends ContentListItem {
  quotes: QuoteRecord[];
}

export interface BookItem extends ContentListItem {
  sourcePath?: string | null;
  author?: string | null;
  additionalAuthors?: string[];
  image?: string | null;
  imageAlt?: string | null;
  status?: "currently-reading" | "read" | "to-read" | string | null;
  progress?: number | string | null;
  rating?: number | string | null;
  review?: string | null;
  dateRead?: string | Date | null;
  dateAdded?: string | Date | null;
  pages?: number | string | null;
  publisher?: string | null;
  publicationYear?: number | string | null;
  binding?: string | null;
  isbn13?: string | null;
  goodreadsUrl?: string | null;
  bookshelves?: string[];
}

export interface PhotoItem extends ContentListItem {
  image?: string | null;
  thumbnail?: string | null;
  imageAlt?: string | null;
  caption?: string | null;
  imageCount?: number;
  width?: number;
  height?: number;
}

export interface PhotoImage {
  src: string;
  alt?: string | null;
  caption?: string | null;
}

export interface ArchiveItem extends ContentListItem {
  section: string;
}

export interface BacklinkItem {
  title: string;
  href: string;
  date?: string | Date | null;
}
