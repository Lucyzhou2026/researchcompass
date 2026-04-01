export interface Citation {
  id: string;
  type: 'in-text' | 'reference';
  rawText: string;
  authors: string[];
  year: number;
  title?: string;
  journal?: string;
  doi?: string;
  matchStatus: 'matched' | 'missing' | 'unused' | 'pending';
  metadata?: LiteratureMetadata;
  index: number;
  length: number;
}

export interface LiteratureMetadata {
  id?: string;
  title: string;
  authors: string[];
  year: number;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  abstract?: string;
  citationCount?: number;
  type?: string;
  isOpenAccess?: boolean;
  summary?: string;
  supportingQuote?: string;
  explanation?: string;
  analysisStatus?: 'pending' | 'loading' | 'completed' | 'failed';
}

export interface ParseResult {
  citations: Citation[];
  missingCitations: Citation[];
  unusedReferences: Citation[];
  totalInText: number;
  totalReferences: number;
}

export type UserLevel = '本科' | '硕士' | '博士' | '教师';

export interface User {
  id: string;
  email: string;
  name: string;
  institution?: string;
  level?: UserLevel;
  created_at: string;
}

export type ResearchParadigm = 'quantitative' | 'qualitative' | 'mixed';
export type ProjectStatus = 'planning' | 'designing' | 'analyzing' | 'completed';

export interface Project {
  id: string;
  user_id: string;
  title: string;
  idea: string;
  refined_question?: string;
  paradigm?: ResearchParadigm;
  methods?: any; // JSONB
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface DataFile {
  id: string;
  project_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  metadata?: any;
  uploaded_at: string;
}

export interface Analysis {
  id: string;
  project_id: string;
  analysis_type: string;
  parameters?: any;
  results?: any;
  interpretation?: string;
  created_at: string;
}

export interface AnalysisResult {
  id: string;
  analysis_id: string;
  result_type: string;
  data?: any;
  chart_type?: string;
  storage_path?: string;
  created_at: string;
}

// Added missing types

export enum LiteratureType {
  JOURNAL = 'journal',
  BOOK = 'book',
  CONFERENCE = 'conference',
  THESIS = 'thesis',
  WEB = 'website',
  REPORT = 'report',
  OTHER = 'other'
}

export enum CitationStyle {
  APA = 'apa',
  MLA = 'mla',
  CHICAGO = 'chicago',
  HARVARD = 'harvard',
  IEEE = 'ieee',
  BIBTEX = 'bibtex'
}

export interface LiteratureItem {
  id: string;
  title: string;
  authors: string[];
  year: number;
  type: LiteratureType;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  journal?: string;
  publisher?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  abstract?: string;
}

export interface AppSettings {
  defaultCitationStyle: CitationStyle;
  itemsPerPage: number;
  enableAutoSave: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface FilterOptions {
  search?: string;
  types: LiteratureType[];
  yearRange?: [number, number];
  tags: string[];
}
