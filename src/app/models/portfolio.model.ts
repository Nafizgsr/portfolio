export interface Profile {
  name: string;
  role: string;
  location: string;
  area: string;
  timezone: string;
  email: string;
  github: string;
  linkedin: string;
  photo: string;
  aboutPhoto: string;
  cv: string;
}

export interface MetaItem {
  label: string;
  value: string;
}

export interface TerminalStep {
  type: 'cmd' | 'out' | 'kv';
  text?: string;
  rows?: MetaItem[];
}

export interface Job {
  period: string;
  year: string;
  place: string;
  role: string;
  summary: string;
  points: string[];
  current?: boolean;
}

export interface Project {
  name: string;
  short: string;
  year: string;
  kind: string;
  description: string;
  role: string;
  when: string;
  where: string;
  highlights: string[];
  stack: string[];
  featured?: FeaturedInfo;
}

export interface ProjectFact {
  value: string;
  label: string;
}

export interface FeaturedInfo {
  label: string;
  title: string;
  summary: string;
  points: string[];
  facts: ProjectFact[];
  image: string;
  mock: number;
}

export interface Capability {
  code: string;
  title: string;
  text: string;
  offset: number;
}

export interface StackGroup {
  id: string;
  label: string;
  color: string;
  angle: number;
}

export interface StackNode {
  label: string;
  group: string;
  size: number;
}

export interface DeployStage {
  name: string;
  verb: string;
}

export interface LogLine {
  at: number;
  text: string;
}

export interface SectionLink {
  id: string;
  label: string;
  inNav: boolean;
}

export interface Highlight {
  value: number;
  suffix: string;
  label: string;
}
