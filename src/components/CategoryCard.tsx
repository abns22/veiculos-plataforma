import React from 'react';
import { Link } from 'react-router-dom';
import { LucideIcon, ArrowRight } from 'lucide-react';

interface CategoryCardProps {
  title: string;
  subtitle: string;
  description: string;
  icon: LucideIcon;
  to: string;
  gradientFrom: string;
  gradientTo: string;
  hoverColor: string;
  stats?: string;
  className?: string;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  subtitle,
  description,
  icon: Icon,
  to,
  gradientFrom,
  gradientTo,
  hoverColor,
  stats,
  className = ''
}) => {
  return (
    <Link
      to={to}
      className={`group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden ${className}`}
    >
      <div className={`relative h-48 bg-gradient-to-br ${gradientFrom} ${gradientTo}`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-white opacity-20"></div>
          <div className="absolute bottom-8 right-8 w-12 h-12 rounded-full bg-white opacity-15"></div>
          <div className="absolute top-1/2 right-1/4 w-8 h-8 rounded-full bg-white opacity-10"></div>
        </div>
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        
        {/* Icon */}
        <div className="absolute top-6 left-6">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
            <Icon className="h-8 w-8 text-white" />
          </div>
        </div>
        
        {/* Stats */}
        {stats && (
          <div className="absolute top-6 right-6">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-1">
              <span className="text-white text-sm font-semibold">{stats}</span>
            </div>
          </div>
        )}
        
        {/* Content */}
        <div className="absolute bottom-6 left-6 right-6">
          <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-white transition-colors">
            {title}
          </h3>
          <p className="text-white text-sm opacity-90">
            {subtitle}
          </p>
        </div>
        
        {/* Arrow */}
        <div className="absolute top-6 right-6">
          <ArrowRight className="h-6 w-6 text-white group-hover:translate-x-1 transition-transform duration-300" />
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-gray-700 transition-colors">
              {description}
            </h4>
            <p className="text-gray-600 text-sm">
              Clique para explorar todas as opções
            </p>
          </div>
          <div className={`flex items-center ${hoverColor} group-hover:opacity-80 transition-opacity`}>
            <span className="text-sm font-medium mr-2">Explorar</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </div>
        </div>
      </div>
    </Link>
  );
};
