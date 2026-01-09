import React, { useReducer, useEffect, useState } from 'react';
import { calculatorReducer } from './reducer';
import { CalculatorActionType } from './types';
import Button from './components/Button';

// Utility to format numbers nicely (e.g. 1,234.56)
const INTEGER_FORMATTER = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

function formatOperand(operand: string | null) {
  if (operand == null) return;
  // Si c'est un message d'erreur ou non-numérique, on retourne tel quel
  if (isNaN(Number(operand)) && operand !== '.' && operand !== '-') return operand;

  const [integer, decimal] = operand.split('.');
  if (decimal == null) return INTEGER_FORMATTER.format(parseFloat(integer));
  return `${INTEGER_FORMATTER.format(parseFloat(integer))},${decimal}`;
}

const HISTORY_STORAGE_KEY = 'calculator_history_v1';

const App: React.FC = () => {
  const [isScientific, setIsScientific] = useState(false);
  const [{ currentOperand, previousOperand, operation, history }, dispatch] = useReducer(
    calculatorReducer,
    {
      currentOperand: null,
      previousOperand: null,
      operation: null,
      history: [],
    },
    (initialState) => {
      try {
        const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (storedHistory) {
          return {
            ...initialState,
            history: JSON.parse(storedHistory),
          };
        }
      } catch (error) {
        console.error("Erreur lors du chargement de l'historique:", error);
      }
      return initialState;
    }
  );

  // Sauvegarde de l'historique dans le localStorage à chaque changement
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de l'historique:", error);
    }
  }, [history]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: e.key } });
      } else if (e.key === '.') {
        dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '.' } });
      } else if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        dispatch({ type: CalculatorActionType.EVALUATE });
      } else if (e.key === 'Backspace') {
        dispatch({ type: CalculatorActionType.DELETE_DIGIT });
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        dispatch({ type: CalculatorActionType.CLEAR });
      } else if (['+', '-', '*', '/'].includes(e.key)) {
        dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: e.key } });
      } else if (e.key === '^') {
        dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '^' } });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4 gap-6">
      
      {/* Container Principal */}
      <div className={`transition-all duration-300 ease-in-out w-full bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border border-slate-700 ${isScientific ? 'max-w-4xl' : 'max-w-sm'}`}>
        
        {/* Header / Mode Switcher */}
        <div className="bg-slate-900 px-6 py-2 flex justify-between items-center border-b border-slate-800">
          <span className="text-slate-400 text-xs font-bold tracking-widest uppercase">
            {isScientific ? 'Scientifique' : 'Standard'}
          </span>
          <button 
            onClick={() => setIsScientific(!isScientific)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-400 px-3 py-1 rounded-full transition-colors border border-slate-700"
          >
            {isScientific ? 'Mode Simple' : 'Mode Sci.'}
          </button>
        </div>

        {/* Display Screen */}
        <div className="bg-slate-900 p-6 flex flex-col items-end justify-end h-32 break-all text-right border-b border-slate-700 relative">
          <div className="text-slate-400 text-sm md:text-lg font-medium h-6">
            {formatOperand(previousOperand)} {operation}
          </div>
          <div className="text-white text-4xl md:text-5xl font-bold mt-2 tracking-wide w-full overflow-hidden text-ellipsis whitespace-nowrap">
            {formatOperand(currentOperand) || '0'}
          </div>
        </div>

        {/* Keypad Layout */}
        <div className="flex flex-col md:flex-row">
          
          {/* Scientific Keypad (Visible only in Scientific Mode) */}
          {isScientific && (
            <div className="p-4 grid grid-cols-4 md:grid-cols-2 gap-3 md:gap-4 md:border-r border-slate-700 bg-slate-800/50">
              <Button variant="secondary" label="sin" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'sin' } })} />
              <Button variant="secondary" label="cos" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'cos' } })} />
              <Button variant="secondary" label="tan" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'tan' } })} />
              <Button variant="secondary" label="log" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'log' } })} />
              <Button variant="secondary" label="ln" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'ln' } })} />
              <Button variant="secondary" label="√" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'sqrt' } })} />
              <Button variant="secondary" label="xʸ" onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '^' } })} />
              <Button variant="secondary" label="π" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'pi' } })} />
              <Button variant="secondary" label="e" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'e' } })} />
            </div>
          )}

          {/* Standard Keypad */}
          <div className="p-4 grid grid-cols-4 gap-3 md:gap-4 flex-grow">
            {/* Row 1 */}
            <Button 
              label="AC" 
              variant="danger" 
              onClick={() => dispatch({ type: CalculatorActionType.CLEAR })} 
              doubleWidth 
            />
            <Button 
              label="DEL" 
              variant="secondary" 
              onClick={() => dispatch({ type: CalculatorActionType.DELETE_DIGIT })} 
            />
            <Button 
              label="÷" 
              variant="accent" 
              onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '/' } })} 
            />

            {/* Row 2 */}
            <Button label="7" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '7' } })} />
            <Button label="8" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '8' } })} />
            <Button label="9" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '9' } })} />
            <Button 
              label="×" 
              variant="accent" 
              onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '*' } })} 
            />

            {/* Row 3 */}
            <Button label="4" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '4' } })} />
            <Button label="5" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '5' } })} />
            <Button label="6" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '6' } })} />
            <Button 
              label="-" 
              variant="accent" 
              onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '-' } })} 
            />

            {/* Row 4 */}
            <Button label="1" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '1' } })} />
            <Button label="2" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '2' } })} />
            <Button label="3" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '3' } })} />
            <Button 
              label="+" 
              variant="accent" 
              onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '+' } })} 
            />

            {/* Row 5 */}
            <Button label="0" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '0' } })} />
            <Button label="." onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '.' } })} />
            <Button 
              label="=" 
              variant="accent" 
              doubleWidth
              onClick={() => dispatch({ type: CalculatorActionType.EVALUATE })} 
            />
          </div>
        </div>
      </div>

      {/* Historique */}
      <div className={`w-full max-w-sm ${isScientific ? 'md:max-w-4xl' : ''} transition-all duration-300`}>
        <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-4 shadow-xl backdrop-blur-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Historique</h3>
            {history.length > 0 && (
              <button 
                onClick={() => dispatch({ type: CalculatorActionType.CLEAR_HISTORY })}
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                Effacer
              </button>
            )}
          </div>
          <div className="h-32 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent">
            {history.length === 0 ? (
              <p className="text-slate-600 text-sm text-center italic py-8">Aucun historique récent</p>
            ) : (
              history.map((item, index) => (
                <div key={index} className="flex flex-col items-end border-b border-slate-700/50 pb-1 last:border-0">
                  <span className="text-slate-500 text-xs">{item.expression} =</span>
                  <span className="text-cyan-400 font-mono text-lg">{formatOperand(item.result)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;