export enum CalculatorActionType {
  ADD_DIGIT = 'ADD_DIGIT',
  CHOOSE_OPERATION = 'CHOOSE_OPERATION',
  SCIENTIFIC_OPERATION = 'SCIENTIFIC_OPERATION',
  CLEAR = 'CLEAR',
  DELETE_DIGIT = 'DELETE_DIGIT',
  EVALUATE = 'EVALUATE',
  CLEAR_HISTORY = 'CLEAR_HISTORY',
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
}

export type CalculatorAction =
  | { type: CalculatorActionType.ADD_DIGIT; payload: { digit: string } }
  | { type: CalculatorActionType.CHOOSE_OPERATION; payload: { operation: string } }
  | { type: CalculatorActionType.SCIENTIFIC_OPERATION; payload: { operation: string } }
  | { type: CalculatorActionType.CLEAR }
  | { type: CalculatorActionType.DELETE_DIGIT }
  | { type: CalculatorActionType.EVALUATE }
  | { type: CalculatorActionType.CLEAR_HISTORY };
