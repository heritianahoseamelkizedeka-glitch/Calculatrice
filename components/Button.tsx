import React from 'react';

interface ButtonProps {
  label: string | React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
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
  
  const baseStyles = "h-16 md:h-20 text-2xl font-semibold rounded-2xl transition-all duration-150 active:scale-95 flex items-center justify-center shadow-lg border-b-4 select-none";
  
  const variants = {
    primary: "bg-slate-700 text-white border-slate-900 hover:bg-slate-600", // Numbers
    secondary: "bg-slate-500 text-white border-slate-800 hover:bg-slate-400", // Top row logic
    accent: "bg-cyan-600 text-white border-cyan-800 hover:bg-cyan-500", // Operations
    danger: "bg-red-500 text-white border-red-800 hover:bg-red-400" // Clear
  };

  const widthClass = doubleWidth ? "col-span-2 w-full aspect-[2/1]" : "w-full aspect-square";

  return (
    <button 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
    >
      {label}
    </button>
  );
};

export default Button;
