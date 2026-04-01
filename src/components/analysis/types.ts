export interface VariableConfig {
  name: string;
  type: 'continuous' | 'categorical' | 'text' | 'ordinal';
  dimension?: string;
  sourceVars?: string[];
  description?: string;
}
