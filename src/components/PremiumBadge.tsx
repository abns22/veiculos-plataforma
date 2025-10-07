import React from 'react';
import { Crown } from 'lucide-react';

interface PremiumBadgeProps {
  isVIP?: boolean;
  className?: string;
}

export const PremiumBadge: React.FC<PremiumBadgeProps> = ({ 
  isVIP = false, 
  className = "" 
}) => {
  if (!isVIP) return null;

  return (
    <div className={`inline-flex items-center space-x-1 ${className}`}>
      <Crown className="w-4 h-4 text-yellow-500" />
      <span className="text-xs font-semibold text-yellow-600">Premium</span>
    </div>
  );
};
