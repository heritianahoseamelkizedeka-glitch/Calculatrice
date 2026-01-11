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

const HISTORY_STORAGE_KEY = 'calculator_history_v2';

const App: React.FC = () => {
  const [isScientific, setIsScientific] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const [{ currentOperand, previousOperand, operation, history, memory }, dispatch] = useReducer(
    calculatorReducer,
    {
      currentOperand: null,
      previousOperand: null,
      operation: null,
      history: [],
      memory: 0,
    },
    (initialState) => {
      try {
        const storedData = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (storedData) {
          const parsed = JSON.parse(storedData);
          // Rétro-compatibilité si l'objet stocké n'avait pas memory
          return {
            ...initialState,
            history: parsed.history || parsed, // support ancien format tableau
            memory: parsed.memory || 0,
          };
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
      }
      return initialState;
    }
  );

  // Sauvegarde de l'historique et de la mémoire
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({ history, memory }));
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    }
  }, [history, memory]);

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
      } else if (e.key === '%') {
        dispatch({ type: CalculatorActionType.PERCENTAGE });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopy = () => {
    const valueToCopy = currentOperand || '0';
    navigator.clipboard.writeText(valueToCopy).then(() => {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    });
  };

  return (
    // Structure plein écran sans bordures externes
    <div className="h-screen w-full flex flex-col bg-slate-900 overflow-hidden">
      
      {/* Header / Mode Switcher */}
      <div className="bg-slate-900 px-6 py-4 flex justify-between items-center z-20 relative shrink-0">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className={`text-xs px-4 py-2 rounded-full transition-colors border flex items-center gap-2 font-medium ${showHistory ? 'bg-cyan-900/50 text-cyan-400 border-cyan-800' : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Historique
        </button>
        
        <button 
          onClick={() => setIsScientific(!isScientific)}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-400 px-4 py-2 rounded-full transition-colors border border-slate-700 font-medium tracking-wide"
        >
          {isScientific ? 'SIMPLE' : 'SCIENTIFIQUE'}
        </button>
      </div>

      {/* Zone d'historique (Overlay) */}
      <div className={`transition-all duration-300 ease-in-out bg-slate-800/95 border-b border-slate-700 overflow-hidden absolute top-16 left-0 right-0 z-30 shadow-2xl backdrop-blur-md ${showHistory ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="p-4 flex flex-col h-full">
            <div className="flex justify-between items-center mb-2 shrink-0">
              <span className="text-xs text-slate-500 font-bold uppercase">Calculs Récents</span>
              {history.length > 0 && (
                <button 
                  onClick={() => dispatch({ type: CalculatorActionType.CLEAR_HISTORY })}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                >
                  Tout effacer
                </button>
              )}
            </div>
            <div className="overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-600 max-h-full pb-4">
              {history.length === 0 ? (
                <p className="text-slate-600 text-sm text-center italic py-8">Aucun historique</p>
              ) : (
                history.map((item, index) => (
                  <div key={index} className="flex flex-col items-end border-b border-slate-700/50 pb-2 last:border-0 hover:bg-slate-700/30 p-2 rounded transition-colors">
                    <span className="text-slate-500 text-xs mb-1">{item.expression} =</span>
                    <span className="text-cyan-400 font-mono text-lg cursor-pointer hover:text-cyan-300" 
                          onClick={() => {
                            dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: item.result } });
                            setShowHistory(false);
                          }}
                    >{formatOperand(item.result)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
      </div>

      {/* Display Screen */}
      <div 
        onClick={handleCopy}
        className="flex-grow bg-slate-900 p-6 flex flex-col items-end justify-end break-all text-right relative cursor-pointer group active:bg-slate-800/50 transition-colors"
        title="Cliquer pour copier"
      >
        {/* Toast Notification */}
        <div className={`absolute top-4 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-sm px-4 py-2 rounded-full shadow-lg transform transition-all duration-200 z-50 ${showToast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
          Résultat copié
        </div>

        {/* Indicateur Mémoire */}
        {memory !== 0 && (
          <div className="absolute top-4 left-6 text-cyan-500 font-bold text-xs tracking-wider border border-cyan-800 rounded px-2 py-0.5">
            MEM
          </div>
        )}

        <div className="text-slate-400 text-lg md:text-xl font-medium h-8 mb-1">
          {formatOperand(previousOperand)} {operation}
        </div>
        <div className="text-white text-5xl md:text-7xl font-bold tracking-tight w-full overflow-hidden text-ellipsis whitespace-nowrap group-hover:text-cyan-50 transition-colors">
          {formatOperand(currentOperand) || '0'}
        </div>
      </div>

      {/* Main Container for Buttons */}
      <div className="flex flex-col bg-slate-900 pb-6 pt-2 px-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-10">
        
        {/* Memory Row */}
        <div className="grid grid-cols-4 gap-3 mb-3 md:mb-4 max-w-lg mx-auto w-full">
          <Button variant="memory" label="MC" onClick={() => dispatch({ type: CalculatorActionType.MEMORY_CLEAR })} />
          <Button variant="memory" label="MR" onClick={() => dispatch({ type: CalculatorActionType.MEMORY_RECALL })} />
          <Button variant="memory" label="M-" onClick={() => dispatch({ type: CalculatorActionType.MEMORY_SUBTRACT })} />
          <Button variant="memory" label="M+" onClick={() => dispatch({ type: CalculatorActionType.MEMORY_ADD })} />
        </div>

        {/* Keypads Container */}
        <div className={`flex flex-col md:flex-row gap-4 justify-center w-full transition-all duration-300 ${isScientific ? 'max-w-6xl' : 'max-w-lg'} mx-auto`}>
          
          {/* Scientific Keypad */}
          {isScientific && (
            <div className="grid grid-cols-4 md:grid-cols-2 gap-3 w-full md:w-auto">
              <Button variant="secondary" label="sin" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'sin' } })} />
              <Button variant="secondary" label="cos" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'cos' } })} />
              
              <Button variant="secondary" label="tan" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'tan' } })} />
              <Button variant="secondary" label="π" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'pi' } })} />
              
              <Button variant="secondary" label="ln" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'ln' } })} />
              <Button variant="secondary" label="log" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'log' } })} />
              
              <Button variant="secondary" label="√" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'sqrt' } })} />
              <Button variant="secondary" label="e" onClick={() => dispatch({ type: CalculatorActionType.SCIENTIFIC_OPERATION, payload: { operation: 'e' } })} />

              <Button variant="secondary" label={<span>x<sup>y</sup></span>} onClick={() => dispatch({ type: CalculatorActionType.CHOOSE_OPERATION, payload: { operation: '^' } })} doubleWidth />
            </div>
          )}

          {/* Standard Keypad */}
          <div className="grid grid-cols-4 gap-3 flex-grow w-full">
            {/* Row 1 */}
            <Button 
              label="AC" 
              variant="danger" 
              onClick={() => dispatch({ type: CalculatorActionType.CLEAR })} 
            />
            <Button 
              label="DEL" 
              variant="secondary" 
              onClick={() => dispatch({ type: CalculatorActionType.DELETE_DIGIT })} 
            />
             <Button 
              label="%" 
              variant="secondary" 
              onClick={() => dispatch({ type: CalculatorActionType.PERCENTAGE })} 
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
            <Button label="00" onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '00' } })} />
            <Button label="." onClick={() => dispatch({ type: CalculatorActionType.ADD_DIGIT, payload: { digit: '.' } })} />
            <Button 
              label="=" 
              variant="accent" 
              onClick={() => dispatch({ type: CalculatorActionType.EVALUATE })} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
