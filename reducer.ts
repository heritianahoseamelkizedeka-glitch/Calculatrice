import { CalculatorState, CalculatorAction, CalculatorActionType } from './types';

const evaluate = ({ currentOperand, previousOperand, operation }: CalculatorState): string | { error: string } => {
  const prev = parseFloat(previousOperand || '');
  const current = parseFloat(currentOperand || '');
  
  if (isNaN(prev) || isNaN(current)) return { error: 'Erreur' };
  
  let computation = 0;
  switch (operation) {
    case '+':
      computation = prev + current;
      break;
    case '-':
      computation = prev - current;
      break;
    case '*':
      computation = prev * current;
      break;
    case '/':
      if (current === 0) return { error: 'Div par 0' };
      computation = prev / current;
      break;
    case '^':
      computation = Math.pow(prev, current);
      break;
  }

  if (!isFinite(computation) || isNaN(computation)) {
    return { error: 'Erreur' };
  }

  // Limitation de la précision pour éviter les problèmes de virgule flottante
  return Number(computation.toPrecision(15)).toString();
};

const performScientificOp = (operation: string, currentOperand: string | null): string | { error: string } => {
  const current = parseFloat(currentOperand || '0');
  
  if (isNaN(current)) return { error: 'Entrée Invalide' };

  let result = 0;
  switch (operation) {
    case 'sin': result = Math.sin(current); break;
    case 'cos': result = Math.cos(current); break;
    case 'tan': result = Math.tan(current); break;
    case 'log': 
      if (current <= 0) return { error: 'Domaine Invalide' };
      result = Math.log10(current); 
      break;
    case 'ln': 
      if (current <= 0) return { error: 'Domaine Invalide' };
      result = Math.log(current); 
      break;
    case 'sqrt': 
      if (current < 0) return { error: 'Entrée Négative' };
      result = Math.sqrt(current); 
      break;
    case 'pi': result = Math.PI; break;
    case 'e': result = Math.E; break;
    default: return current.toString();
  }

  if (!isFinite(result) || isNaN(result)) return { error: 'Erreur' };

  return Number(result.toPrecision(15)).toString();
}

// Helper pour récupérer la valeur affichée actuelle pour les opérations mémoire
const getCurrentValue = (state: CalculatorState): number => {
  if (state.currentOperand) return parseFloat(state.currentOperand);
  if (state.previousOperand) return parseFloat(state.previousOperand);
  return 0;
};

export const calculatorReducer = (state: CalculatorState, action: CalculatorAction): CalculatorState => {
  switch (action.type) {
    case CalculatorActionType.ADD_DIGIT:
      // Réinitialisation si nous sommes en état d'erreur ou après un calcul
      if (state.overwrite || state.error) {
        return {
          ...state,
          currentOperand: action.payload.digit,
          error: null,
          overwrite: false,
        };
      }
      if (action.payload.digit === '0' && state.currentOperand === '0') {
        return state;
      }
      if (action.payload.digit === '00' && state.currentOperand === '0') {
        return state;
      }
      if (action.payload.digit === '.' && state.currentOperand?.includes('.')) {
        return state;
      }
      return {
        ...state,
        currentOperand: `${state.currentOperand || ''}${action.payload.digit}`,
      };

    case CalculatorActionType.CHOOSE_OPERATION:
      if (state.error) return state; // Bloquer les opérations si erreur
      if (state.currentOperand == null && state.previousOperand == null) {
        return state;
      }

      if (state.currentOperand == null) {
        return {
          ...state,
          operation: action.payload.operation,
        };
      }

      if (state.previousOperand == null) {
        return {
          ...state,
          operation: action.payload.operation,
          previousOperand: state.currentOperand,
          currentOperand: null,
        };
      }

      const evalResult = evaluate(state);
      if (typeof evalResult === 'object' && evalResult.error) {
        return {
          ...state,
          overwrite: true,
          previousOperand: null,
          operation: null,
          currentOperand: evalResult.error,
          error: evalResult.error
        };
      }

      return {
        ...state,
        previousOperand: evalResult as string,
        operation: action.payload.operation,
        currentOperand: null,
      };

    case CalculatorActionType.SCIENTIFIC_OPERATION:
      if (['pi', 'e'].includes(action.payload.operation)) {
        const val = performScientificOp(action.payload.operation, '0');
        return {
          ...state,
          currentOperand: val as string,
          overwrite: true,
          error: null
        };
      }
      
      if (state.currentOperand == null && !state.previousOperand) return state;
      
      // Si on n'a pas d'opérande courant mais qu'on a un précédent (ex: après un calcul), on utilise le précédent
      const operandToUse = state.currentOperand == null ? state.previousOperand : state.currentOperand;
      
      const sciResult = performScientificOp(action.payload.operation, operandToUse);
      
      if (typeof sciResult === 'object' && sciResult.error) {
        return {
           ...state,
           overwrite: true,
           currentOperand: sciResult.error,
           error: sciResult.error
        };
      }

      return {
        ...state,
        currentOperand: sciResult as string,
        overwrite: true,
      };

    case CalculatorActionType.PERCENTAGE:
      if (state.currentOperand == null) return state;
      const current = parseFloat(state.currentOperand);
      if (isNaN(current)) return state;
      
      const percentValue = (current / 100).toString();
      
      return {
        ...state,
        currentOperand: percentValue,
        overwrite: true, // Le résultat est prêt à être utilisé ou écrasé
      };

    case CalculatorActionType.MEMORY_CLEAR:
      return { ...state, memory: 0 };

    case CalculatorActionType.MEMORY_RECALL:
      return {
        ...state,
        currentOperand: state.memory.toString(),
        overwrite: true,
      };

    case CalculatorActionType.MEMORY_ADD:
      return {
        ...state,
        memory: state.memory + getCurrentValue(state),
        overwrite: true, // On considère que l'action termine l'entrée courante
      };

    case CalculatorActionType.MEMORY_SUBTRACT:
      return {
        ...state,
        memory: state.memory - getCurrentValue(state),
        overwrite: true,
      };

    case CalculatorActionType.CLEAR:
      return {
        ...state,
        currentOperand: null,
        previousOperand: null,
        operation: null,
        overwrite: false,
        error: null,
      };

    case CalculatorActionType.DELETE_DIGIT:
      if (state.overwrite || state.error) {
        return {
          ...state,
          currentOperand: null,
          overwrite: false,
          error: null,
        };
      }
      if (state.currentOperand == null) return state;
      if (state.currentOperand.length === 1) {
        return { ...state, currentOperand: null };
      }
      return {
        ...state,
        currentOperand: state.currentOperand.slice(0, -1),
      };

    case CalculatorActionType.EVALUATE:
      if (
        state.operation == null ||
        state.currentOperand == null ||
        state.previousOperand == null
      ) {
        return state;
      }

      const finalResult = evaluate(state);
      
      if (typeof finalResult === 'object' && finalResult.error) {
        return {
          ...state,
          overwrite: true,
          previousOperand: null,
          operation: null,
          currentOperand: finalResult.error,
          error: finalResult.error
        };
      }

      const expression = `${parseFloat(state.previousOperand).toLocaleString('fr-FR')} ${state.operation} ${parseFloat(state.currentOperand).toLocaleString('fr-FR')}`;

      return {
        ...state,
        overwrite: true,
        previousOperand: null,
        operation: null,
        currentOperand: finalResult as string,
        history: [{ expression, result: finalResult as string }, ...state.history].slice(0, 50), // Garder les 50 derniers
      };

    case CalculatorActionType.CLEAR_HISTORY:
      return {
        ...state,
        history: [],
      };

    default:
      return state;
  }
};
