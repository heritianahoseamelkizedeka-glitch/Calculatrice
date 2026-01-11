export enum CalculatorActionType {
  ADD_DIGIT = 'ADD_DIGIT',
  CHOOSE_OPERATION = 'CHOOSE_OPERATION',
  SCIENTIFIC_OPERATION = 'SCIENTIFIC_OPERATION',
  CLEAR = 'CLEAR',
  DELETE_DIGIT = 'DELETE_DIGIT',
  EVALUATE = 'EVALUATE',
  CLEAR_HISTORY = 'CLEAR_HISTORY',
  PERCENTAGE = 'PERCENTAGE',
  MEMORY_ADD = 'MEMORY_ADD',
  MEMORY_SUBTRACT = 'MEMORY_SUBTRACT',
  MEMORY_RECALL = 'MEMORY_RECALL',
  MEMORY_CLEAR = 'MEMORY_CLEAR',
}

export interface HistoryItem {
  expression: string;
  result: string;
}

export interface CalculatorState {
  currentOperand: string | null;
  previousOperand: string | null;
  operation: string | null;
  overwrite?: boolean;
  history: HistoryItem[];
  error?: string | null;
  memory: number;
}

export type CalculatorAction =
  | { type: CalculatorActionType.ADD_DIGIT; payload: { digit: string } }
  | { type: CalculatorActionType.CHOOSE_OPERATION; payload: { operation: string } }
  | { type: CalculatorActionType.SCIENTIFIC_OPERATION; payload: { operation: string } }
  | { type: CalculatorActionType.CLEAR }
  | { type: CalculatorActionType.DELETE_DIGIT }
  | { type: CalculatorActionType.EVALUATE }
  | { type: CalculatorActionType.CLEAR_HISTORY }
  | { type: CalculatorActionType.PERCENTAGE }
  | { type: CalculatorActionType.MEMORY_ADD }
  | { type: CalculatorActionType.MEMORY_SUBTRACT }
  | { type: CalculatorActionType.MEMORY_RECALL }
  | { type: CalculatorActionType.MEMORY_CLEAR };
