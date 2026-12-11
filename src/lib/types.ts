export interface VaultFile { path: string; sha: string; text: string }

export interface Task { index: number; done: boolean; title: string; sub: string }

export interface WeekNote {
  path: string; week: string; van: string; tot: string; module: string;
  planweek: number | null; leerdoel: string;
  urenGepland: number | null; urenGestudeerd: number;
  belasting: string; tasks: Task[];
}

export type LeStatus = 'open' | 'bezig' | 'af';
export interface Leereenheid {
  nr: number; titel: string; deel: number; blz: string;
  weekStart: number; weekAf: number; status: LeStatus;
}
export interface Hoofdstuk { nr: number; titel: string; gedaan: number; totaal: number }

export interface Module {
  path: string; name: string; code: string; periode: string; ec: number;
  status: string; start: string; einde: string;
  leereenheden: Leereenheid[]; hoofdstukken: Hoofdstuk[];
}

export interface Deadline {
  path: string; title: string; date: string; tijd: string; soort: string;
  module: string; status: string; afmeldenTot: string;
}

export interface Schedule { label: string; tone: 'ok' | 'ahead' | 'behind' | 'idle'; behind: number; ahead: number }

export interface Model {
  today: string;
  weeks: WeekNote[];
  modules: Module[];
  deadlines: Deadline[];
  currentWeek: WeekNote | null;
  weekIsUpcoming: boolean;
}
