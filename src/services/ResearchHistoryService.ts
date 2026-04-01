import { v4 as uuidv4 } from 'uuid';

export type AnalysisEventType = 
  | 'code_created' 
  | 'code_merged' 
  | 'theme_created' 
  | 'memo_created' 
  | 'memo_updated' 
  | 'ai_chat' 
  | 'learning_milestone';

export interface AnalysisEvent {
  id: string;
  type: AnalysisEventType;
  timestamp: number;
  description: string;
  metadata?: any;
  userRole?: 'researcher' | 'student' | 'teacher';
}

class ResearchHistoryService {
  private events: AnalysisEvent[] = [];
  private listeners: ((events: AnalysisEvent[]) => void)[] = [];

  constructor() {
    // Load from localStorage if available
    const saved = localStorage.getItem('research_analysis_history');
    if (saved) {
      try {
        this.events = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse research history', e);
      }
    }
  }

  addEvent(type: AnalysisEventType, description: string, metadata?: any, userRole: 'researcher' | 'student' | 'teacher' = 'researcher') {
    const event: AnalysisEvent = {
      id: uuidv4(),
      type,
      timestamp: Date.now(),
      description,
      metadata,
      userRole
    };
    
    this.events.unshift(event); // Add to beginning
    this.save();
    this.notify();
    return event;
  }

  getEvents(): AnalysisEvent[] {
    return this.events;
  }

  subscribe(listener: (events: AnalysisEvent[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private save() {
    localStorage.setItem('research_analysis_history', JSON.stringify(this.events));
  }

  private notify() {
    this.listeners.forEach(l => l(this.events));
  }
  
  clear() {
    this.events = [];
    this.save();
    this.notify();
  }
}

export const researchHistory = new ResearchHistoryService();
