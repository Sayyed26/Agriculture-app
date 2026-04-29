
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white p-4 sm:p-6 rounded-2xl shadow-lg shadow-slate-200/50 ${className}`}>
      {children}
    </div>
  );
};