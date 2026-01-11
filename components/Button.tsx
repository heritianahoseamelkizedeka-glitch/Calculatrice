import React from 'react';

interface ButtonProps {
  label: string | React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'memory';
  className?: string;
  doubleWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  variant = 'primary', 
  className = '',
  doubleWidth = false
}) => {
  
  // Base: Forme arrondie, ombre portée, transition active, alignement
  // Ajout de "active:translate-y-0.5 active:shadow-sm" pour l'effet de pression
  const baseStyles = "h-16 md:h-20 text-xl md:text-2xl font-semibold rounded-2xl flex items-center justify-center shadow-lg transition-all duration-100 active:scale-95 active:shadow-inner border border-white/5 select-none relative overflow-hidden";
  
  // Utilisation de gradients pour l'élégance
  const variants = {
    // Chiffres : Gris foncé/bleuté subtil
    primary: "bg-gradient-to-br from-slate-600 to-slate-800 text-white hover:brightness-110 shadow-[0_4px_0_0_rgba(30,41,59,0.8)] active:shadow-none active:translate-y-[4px]",
    
    // Fonctions Sci/Haut : Gris plus clair
    secondary: "bg-gradient-to-br from-slate-500 to-slate-700 text-slate-100 hover:brightness-110 shadow-[0_4px_0_0_rgba(51,65,85,0.8)] active:shadow-none active:translate-y-[4px]",
    
    // Opérateurs : Cyan/Bleu vibrant
    accent: "bg-gradient-to-br from-cyan-500 to-cyan-700 text-white hover:brightness-110 shadow-[0_4px_0_0_rgba(8,145,178,0.8)] active:shadow-none active:translate-y-[4px]",
    
    // Danger/Effacer : Rouge/Orange
    danger: "bg-gradient-to-br from-rose-500 to-rose-700 text-white hover:brightness-110 shadow-[0_4px_0_0_rgba(190,18,60,0.8)] active:shadow-none active:translate-y-[4px]",

    // Mémoire : Plus sombre, discret
    memory: "h-12 md:h-14 text-lg bg-gradient-to-br from-slate-700 to-slate-900 text-cyan-400 border-slate-700 hover:brightness-125 shadow-md active:scale-95"
  };

  const widthClass = doubleWidth ? "col-span-2 w-full" : "w-full";

  return (
    <button 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
    >
      {/* Petit effet de brillance en haut */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-t-2xl"></div>
      <span className="relative z-10">{label}</span>
    </button>
  );
};

export default Button;
