import React from 'react';
import { Star, Crown } from 'lucide-react';

interface HighlightBadgeProps {
  isHighlighted?: boolean;
  isVIP?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const HighlightBadge: React.FC<HighlightBadgeProps> = ({ 
  isHighlighted = false, 
  isVIP = false, 
  className = '',
  size = 'md'
}) => {
  if (!isHighlighted && !isVIP) return null;

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  if (isVIP) {
    return (
      <div className={`inline-flex items-center space-x-1 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 font-bold rounded-full ${sizeClasses[size]} ${className}`}>
        <Crown className={iconSizes[size]} />
        <span>VIP</span>
      </div>
    );
  }

  if (isHighlighted) {
    return (
      <div className={`inline-flex items-center space-x-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-full ${sizeClasses[size]} ${className}`}>
        <Star className={iconSizes[size]} />
        <span>DESTAQUE</span>
      </div>
    );
  }

  return null;
};

export default HighlightBadge;
