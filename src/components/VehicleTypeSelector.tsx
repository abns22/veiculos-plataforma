import React from 'react';
import { Car, Bike, Truck, Bus } from 'lucide-react';

interface VehicleTypeSelectorProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
  className?: string;
}

const VEHICLE_TYPES = [
  {
    id: 'car',
    name: 'Carro',
    icon: Car,
    description: 'Automóveis de passeio, sedãs, hatches, etc.',
    color: 'blue'
  },
  {
    id: 'motorcycle',
    name: 'Moto',
    icon: Bike,
    description: 'Motocicletas, scooters, ciclomotores',
    color: 'green'
  },
  {
    id: 'suv',
    name: 'SUV',
    icon: Car,
    description: 'Veículos utilitários esportivos',
    color: 'purple'
  },
  {
    id: 'truck',
    name: 'Caminhão',
    icon: Truck,
    description: 'Caminhões, pickups, vans comerciais',
    color: 'orange'
  },
  {
    id: 'van',
    name: 'Van/Ônibus',
    icon: Bus,
    description: 'Vans de passageiros, microônibus',
    color: 'red'
  }
];

export const VehicleTypeSelector: React.FC<VehicleTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
  className = ''
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Qual tipo de veículo?
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Selecione o tipo de veículo para ver campos específicos
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {VEHICLE_TYPES.map((type) => {
          const Icon = type.icon;
          const isSelected = selectedType === type.id;
          
          return (
            <button
              key={type.id}
              onClick={() => onTypeChange(type.id)}
              className={`relative p-4 rounded-lg border-2 transition-all duration-200 ${
                isSelected
                  ? `border-${type.color}-500 bg-${type.color}-50 shadow-md`
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              {isSelected && (
                <div className={`absolute top-2 right-2 w-6 h-6 bg-${type.color}-500 rounded-full flex items-center justify-center`}>
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
              
              <div className="flex flex-col items-center text-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                  isSelected ? `bg-${type.color}-500` : 'bg-gray-100'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    isSelected ? 'text-white' : 'text-gray-600'
                  }`} />
                </div>
                
                <h4 className={`font-semibold mb-1 ${
                  isSelected ? `text-${type.color}-700` : 'text-gray-900'
                }`}>
                  {type.name}
                </h4>
                
                <p className={`text-xs ${
                  isSelected ? `text-${type.color}-600` : 'text-gray-500'
                }`}>
                  {type.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
