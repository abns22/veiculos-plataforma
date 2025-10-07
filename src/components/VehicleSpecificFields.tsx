import React from 'react';
import { 
  Car, 
  Bike, 
  Truck, 
  Bus, 
  Gauge, 
  Fuel, 
  Settings, 
  Shield, 
  Wrench,
  Star,
  CheckCircle
} from 'lucide-react';

interface VehicleSpecificFieldsProps {
  vehicleType: string;
  formData: any;
  onFieldChange: (field: string, value: any) => void;
  className?: string;
}

export const VehicleSpecificFields: React.FC<VehicleSpecificFieldsProps> = ({
  vehicleType,
  formData,
  onFieldChange,
  className = ''
}) => {
  const renderCarFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Carroceria
          </label>
          <select
            value={formData.car_body_type || ''}
            onChange={(e) => onFieldChange('car_body_type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="hatchback">Hatchback</option>
            <option value="sedan">Sedã</option>
            <option value="coupe">Cupê</option>
            <option value="convertible">Conversível</option>
            <option value="wagon">Perua</option>
            <option value="pickup">Pickup</option>
            <option value="suv">SUV</option>
            <option value="crossover">Crossover</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Condição do Veículo
          </label>
          <select
            value={formData.vehicle_condition || ''}
            onChange={(e) => onFieldChange('vehicle_condition', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="new">Novo</option>
            <option value="used">Usado</option>
            <option value="salvage">Sinistrado</option>
            <option value="rebuilt">Reconstruído</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cilindrada do Motor (L)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.engine_displacement || ''}
            onChange={(e) => onFieldChange('engine_displacement', parseFloat(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 1.6"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Potência (CV)
          </label>
          <input
            type="number"
            value={formData.engine_power || ''}
            onChange={(e) => onFieldChange('engine_power', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 120"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Torque (Nm)
          </label>
          <input
            type="number"
            value={formData.engine_torque || ''}
            onChange={(e) => onFieldChange('engine_torque', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 200"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Consumo na Cidade (km/l)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.fuel_consumption_city || ''}
            onChange={(e) => onFieldChange('fuel_consumption_city', parseFloat(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 12.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Consumo na Estrada (km/l)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.fuel_consumption_highway || ''}
            onChange={(e) => onFieldChange('fuel_consumption_highway', parseFloat(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 16.2"
          />
        </div>
      </div>

      {/* Equipamentos e Segurança */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Shield className="h-5 w-5 mr-2 text-blue-600" />
          Equipamentos e Segurança
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { field: 'air_conditioning', label: 'Ar Condicionado' },
            { field: 'abs', label: 'ABS' },
            { field: 'airbag_driver', label: 'Airbag Motorista' },
            { field: 'airbag_passenger', label: 'Airbag Passageiro' },
            { field: 'power_steering', label: 'Direção Hidráulica' },
            { field: 'electric_windows', label: 'Vidros Elétricos' },
            { field: 'central_locking', label: 'Travas Centrais' },
            { field: 'alarm_system', label: 'Alarme' },
            { field: 'bluetooth', label: 'Bluetooth' },
            { field: 'parking_sensors', label: 'Sensor de Ré' },
            { field: 'rearview_camera', label: 'Câmera de Ré' },
            { field: 'leather_seats', label: 'Bancos de Couro' }
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center">
              <input
                type="checkbox"
                checked={formData[field] || false}
                onChange={(e) => onFieldChange(field, e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderMotorcycleFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria da Moto
          </label>
          <select
            value={formData.motorcycle_category || ''}
            onChange={(e) => onFieldChange('motorcycle_category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="street">Street</option>
            <option value="sport">Sport</option>
            <option value="cruiser">Cruiser</option>
            <option value="touring">Touring</option>
            <option value="dirt">Off-road</option>
            <option value="scooter">Scooter</option>
            <option value="electric">Elétrica</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cilindros
          </label>
          <select
            value={formData.engine_cylinders || ''}
            onChange={(e) => onFieldChange('engine_cylinders', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="1">1 Cilindro</option>
            <option value="2">2 Cilindros</option>
            <option value="3">3 Cilindros</option>
            <option value="4">4 Cilindros</option>
            <option value="6">6 Cilindros</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cilindrada (cc)
          </label>
          <input
            type="number"
            value={formData.engine_displacement || ''}
            onChange={(e) => onFieldChange('engine_displacement', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Altura do Banco (mm)
          </label>
          <input
            type="number"
            value={formData.seat_height || ''}
            onChange={(e) => onFieldChange('seat_height', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 820"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Peso Seco (kg)
          </label>
          <input
            type="number"
            value={formData.dry_weight || ''}
            onChange={(e) => onFieldChange('dry_weight', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 180"
          />
        </div>
      </div>

      {/* Equipamentos da Moto */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Bike className="h-5 w-5 mr-2 text-green-600" />
          Equipamentos da Moto
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { field: 'abs_moto', label: 'ABS' },
            { field: 'traction_control_moto', label: 'Controle de Tração' },
            { field: 'cruise_control', label: 'Piloto Automático' },
            { field: 'heated_grips', label: 'Grips Aquecidos' },
            { field: 'quick_shifter', label: 'Quick Shifter' },
            { field: 'launch_control', label: 'Launch Control' },
            { field: 'passenger_seat', label: 'Banco do Passageiro' },
            { field: 'saddlebags', label: 'Bagagens Laterais' },
            { field: 'top_case', label: 'Bauleto' },
            { field: 'crash_protection', label: 'Proteção de Queda' }
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center">
              <input
                type="checkbox"
                checked={formData[field] || false}
                onChange={(e) => onFieldChange(field, e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSUVFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria SUV
          </label>
          <select
            value={formData.suv_category || ''}
            onChange={(e) => onFieldChange('suv_category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="compact">Compacto</option>
            <option value="mid-size">Médio</option>
            <option value="full-size">Grande</option>
            <option value="luxury">Luxo</option>
            <option value="off-road">Off-road</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tração
          </label>
          <select
            value={formData.off_road_capability || ''}
            onChange={(e) => onFieldChange('off_road_capability', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="2wd">2WD (Tração Dianteira)</option>
            <option value="4wd">4WD (4x4)</option>
            <option value="awd">AWD (Tração Integral)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacidade de Reboque (kg)
          </label>
          <input
            type="number"
            value={formData.towing_capacity || ''}
            onChange={(e) => onFieldChange('towing_capacity', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 2000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacidade de Carga (kg)
          </label>
          <input
            type="number"
            value={formData.payload_capacity || ''}
            onChange={(e) => onFieldChange('payload_capacity', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacidade de Passageiros
          </label>
          <select
            value={formData.seating_capacity || ''}
            onChange={(e) => onFieldChange('seating_capacity', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="5">5 Passageiros</option>
            <option value="7">7 Passageiros</option>
            <option value="8">8 Passageiros</option>
            <option value="9">9 Passageiros</option>
          </select>
        </div>
      </div>

      {/* Equipamentos SUV */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Truck className="h-5 w-5 mr-2 text-purple-600" />
          Equipamentos SUV
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { field: 'differential_lock', label: 'Bloqueio do Diferencial' },
            { field: 'low_range', label: 'Redução' },
            { field: 'hill_descent_control', label: 'Controle de Descida' },
            { field: 'roof_rails', label: 'Grilhas no Teto' },
            { field: 'third_row_seating', label: 'Terceira Fileira' },
            { field: 'power_liftgate', label: 'Porta-malas Elétrico' },
            { field: 'panoramic_sunroof', label: 'Teto Solar Panorâmico' },
            { field: 'running_boards', label: 'Degraus Laterais' }
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center">
              <input
                type="checkbox"
                checked={formData[field] || false}
                onChange={(e) => onFieldChange(field, e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTruckFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria do Caminhão
          </label>
          <select
            value={formData.truck_category || ''}
            onChange={(e) => onFieldChange('truck_category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="light">Leve (até 3.5t)</option>
            <option value="medium">Médio (3.5t - 7.5t)</option>
            <option value="heavy">Pesado (7.5t - 16t)</option>
            <option value="extra-heavy">Extra Pesado (acima de 16t)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Caminhão
          </label>
          <select
            value={formData.truck_type || ''}
            onChange={(e) => onFieldChange('truck_type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="pickup">Pickup</option>
            <option value="box_truck">Baú</option>
            <option value="flatbed">Carreta</option>
            <option value="tanker">Tanque</option>
            <option value="dump">Caçamba</option>
            <option value="crane">Guincho</option>
            <option value="tow">Reboque</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Peso Bruto Total (kg)
          </label>
          <input
            type="number"
            value={formData.gvw || ''}
            onChange={(e) => onFieldChange('gvw', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 3500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacidade de Carga (kg)
          </label>
          <input
            type="number"
            value={formData.payload || ''}
            onChange={(e) => onFieldChange('payload', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 1500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Eixos
          </label>
          <select
            value={formData.axles || ''}
            onChange={(e) => onFieldChange('axles', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="2">2 Eixos</option>
            <option value="3">3 Eixos</option>
            <option value="4">4 Eixos</option>
            <option value="5">5 Eixos</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderVanFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria da Van
          </label>
          <select
            value={formData.van_category || ''}
            onChange={(e) => onFieldChange('van_category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Selecione...</option>
            <option value="passenger">Passageiros</option>
            <option value="cargo">Carga</option>
            <option value="minibus">Microônibus</option>
            <option value="full-size">Grande</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacidade de Passageiros
          </label>
          <input
            type="number"
            value={formData.passenger_capacity || ''}
            onChange={(e) => onFieldChange('passenger_capacity', parseInt(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 15"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Volume de Carga (m³)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.cargo_volume || ''}
            onChange={(e) => onFieldChange('cargo_volume', parseFloat(e.target.value) || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Ex: 8.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Porta Corrediça
          </label>
          <select
            value={formData.sliding_door ? 'yes' : 'no'}
            onChange={(e) => onFieldChange('sliding_door', e.target.value === 'yes')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="no">Não</option>
            <option value="yes">Sim</option>
          </select>
        </div>
      </div>

      {/* Equipamentos Van */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Bus className="h-5 w-5 mr-2 text-red-600" />
          Equipamentos da Van
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { field: 'sliding_door', label: 'Porta Corrediça' },
            { field: 'ramp_access', label: 'Acesso por Rampa' },
            { field: 'wheelchair_accessible', label: 'Acessível para Cadeirantes' }
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center">
              <input
                type="checkbox"
                checked={formData[field] || false}
                onChange={(e) => onFieldChange(field, e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  if (!vehicleType) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Selecione um tipo de veículo para ver os campos específicos</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {vehicleType === 'car' && renderCarFields()}
      {vehicleType === 'motorcycle' && renderMotorcycleFields()}
      {vehicleType === 'suv' && renderSUVFields()}
      {vehicleType === 'truck' && renderTruckFields()}
      {vehicleType === 'van' && renderVanFields()}
    </div>
  );
};
