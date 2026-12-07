export interface Book {
  slug: string;
  title: string;
  author: string;
  authorYears: string | null;
  authorBio: string;
  year: number;
  yearLabel: string;
  language: string;
  tagline: string;
  summary: string;
  themes: string[];
  whyRead: string;
  /** Public-domain opening lines only. */
  excerpt: string | null;
  position: number;
}

export interface Section {
  slug: string;
  name: string;
  tagline: string;
  hue: number;
  books: Book[];
}

export interface LibraryData {
  sections: Section[];
}

export interface MyState {
  favorites: string[];
  progress: Record<string, number>;
  notes: Record<string, string>;
}
