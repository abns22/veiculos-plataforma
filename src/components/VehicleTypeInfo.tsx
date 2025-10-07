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
  CheckCircle,
  X
} from 'lucide-react';
import { Vehicle } from '../types';

interface VehicleTypeInfoProps {
  vehicle: Vehicle;
  className?: string;
}

export const VehicleTypeInfo: React.FC<VehicleTypeInfoProps> = ({
  vehicle,
  className = ''
}) => {
  const getVehicleTypeIcon = (type: string) => {
    switch (type) {
      case 'car':
        return <Car className="h-5 w-5 text-blue-600" />;
      case 'motorcycle':
        return <Bike className="h-5 w-5 text-green-600" />;
      case 'suv':
        return <Truck className="h-5 w-5 text-purple-600" />;
      case 'truck':
        return <Truck className="h-5 w-5 text-orange-600" />;
      case 'van':
        return <Bus className="h-5 w-5 text-red-600" />;
      default:
        return <Car className="h-5 w-5 text-gray-600" />;
    }
  };

  const getVehicleTypeName = (type: string) => {
    switch (type) {
      case 'car':
        return 'Carro';
      case 'motorcycle':
        return 'Moto';
      case 'suv':
        return 'SUV';
      case 'truck':
        return 'Caminhão';
      case 'van':
        return 'Van/Ônibus';
      default:
        return 'Veículo';
    }
  };

  const renderCarInfo = () => (
    <div className="space-y-4">
      {/* Informações do Motor */}
      {(vehicle.engine_displacement || vehicle.engine_power || vehicle.engine_torque) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Settings className="h-5 w-5 mr-2 text-blue-600" />
            Motor
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vehicle.engine_displacement && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Cilindrada</div>
                <div className="font-semibold">{vehicle.engine_displacement}L</div>
              </div>
            )}
            {vehicle.engine_power && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Potência</div>
                <div className="font-semibold">{vehicle.engine_power} CV</div>
              </div>
            )}
            {vehicle.engine_torque && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Torque</div>
                <div className="font-semibold">{vehicle.engine_torque} Nm</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Consumo */}
      {(vehicle.fuel_consumption_city || vehicle.fuel_consumption_highway) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Fuel className="h-5 w-5 mr-2 text-green-600" />
            Consumo
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.fuel_consumption_city && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Cidade</div>
                <div className="font-semibold">{vehicle.fuel_consumption_city} km/l</div>
              </div>
            )}
            {vehicle.fuel_consumption_highway && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Estrada</div>
                <div className="font-semibold">{vehicle.fuel_consumption_highway} km/l</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dimensões e Capacidades */}
      {(vehicle.weight || vehicle.seating_capacity || vehicle.trunk_volume || vehicle.fuel_tank_capacity) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Gauge className="h-5 w-5 mr-2 text-blue-600" />
            Dimensões e Capacidades
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {vehicle.weight && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Peso</div>
                <div className="font-semibold">{vehicle.weight} kg</div>
              </div>
            )}
            {vehicle.seating_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Lugares</div>
                <div className="font-semibold">{vehicle.seating_capacity}</div>
              </div>
            )}
            {vehicle.trunk_volume && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Porta-malas</div>
                <div className="font-semibold">{vehicle.trunk_volume}L</div>
              </div>
            )}
            {vehicle.fuel_tank_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Tanque</div>
                <div className="font-semibold">{vehicle.fuel_tank_capacity}L</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Performance */}
      {(vehicle.acceleration_0_100 || vehicle.max_speed) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Star className="h-5 w-5 mr-2 text-yellow-600" />
            Performance
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.acceleration_0_100 && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">0-100 km/h</div>
                <div className="font-semibold">{vehicle.acceleration_0_100}s</div>
              </div>
            )}
            {vehicle.max_speed && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Velocidade Máxima</div>
                <div className="font-semibold">{vehicle.max_speed} km/h</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Equipamentos */}
      {getCarEquipments().length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Shield className="h-5 w-5 mr-2 text-purple-600" />
            Equipamentos
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {getCarEquipments().map((equipment, index) => (
              <div key={index} className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                {equipment}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderMotorcycleInfo = () => (
    <div className="space-y-4">
      {/* Informações da Moto */}
      {(vehicle.engine_displacement || vehicle.engine_cylinders || vehicle.seat_height || vehicle.dry_weight || vehicle.wet_weight || vehicle.fuel_capacity) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Settings className="h-5 w-5 mr-2 text-green-600" />
            Especificações
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicle.engine_displacement && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Cilindrada</div>
                <div className="font-semibold">{vehicle.engine_displacement}cc</div>
              </div>
            )}
            {vehicle.engine_cylinders && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Cilindros</div>
                <div className="font-semibold">{vehicle.engine_cylinders}</div>
              </div>
            )}
            {vehicle.engine_stroke && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Tempo</div>
                <div className="font-semibold">{vehicle.engine_stroke}</div>
              </div>
            )}
            {vehicle.seat_height && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Altura do Banco</div>
                <div className="font-semibold">{vehicle.seat_height}mm</div>
              </div>
            )}
            {vehicle.dry_weight && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Peso Seco</div>
                <div className="font-semibold">{vehicle.dry_weight}kg</div>
              </div>
            )}
            {vehicle.wet_weight && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Peso Molhado</div>
                <div className="font-semibold">{vehicle.wet_weight}kg</div>
              </div>
            )}
            {vehicle.fuel_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Tanque</div>
                <div className="font-semibold">{vehicle.fuel_capacity}L</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sistema de Refrigeração e Partida */}
      {(vehicle.cooling_system || vehicle.starter_type) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Wrench className="h-5 w-5 mr-2 text-blue-600" />
            Sistema
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.cooling_system && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Refrigeração</div>
                <div className="font-semibold capitalize">{vehicle.cooling_system}</div>
              </div>
            )}
            {vehicle.starter_type && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Partida</div>
                <div className="font-semibold capitalize">{vehicle.starter_type}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pneus e Rodas */}
      {(vehicle.front_tire_size || vehicle.rear_tire_size || vehicle.wheel_type) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Settings className="h-5 w-5 mr-2 text-purple-600" />
            Pneus e Rodas
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vehicle.front_tire_size && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Pneu Dianteiro</div>
                <div className="font-semibold">{vehicle.front_tire_size}</div>
              </div>
            )}
            {vehicle.rear_tire_size && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Pneu Traseiro</div>
                <div className="font-semibold">{vehicle.rear_tire_size}</div>
              </div>
            )}
            {vehicle.wheel_type && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Tipo de Roda</div>
                <div className="font-semibold capitalize">{vehicle.wheel_type}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Equipamentos da Moto */}
      {getMotorcycleEquipments().length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Bike className="h-5 w-5 mr-2 text-green-600" />
            Equipamentos
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {getMotorcycleEquipments().map((equipment, index) => (
              <div key={index} className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                {equipment}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderSUVInfo = () => (
    <div className="space-y-4">
      {/* Capacidades */}
      {(vehicle.towing_capacity || vehicle.payload_capacity || vehicle.seating_capacity) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Truck className="h-5 w-5 mr-2 text-purple-600" />
            Capacidades
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vehicle.towing_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Reboque</div>
                <div className="font-semibold">{vehicle.towing_capacity}kg</div>
              </div>
            )}
            {vehicle.payload_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Carga</div>
                <div className="font-semibold">{vehicle.payload_capacity}kg</div>
              </div>
            )}
            {vehicle.seating_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Passageiros</div>
                <div className="font-semibold">{vehicle.seating_capacity}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Equipamentos SUV */}
      {getSUVEquipments().length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Truck className="h-5 w-5 mr-2 text-purple-600" />
            Equipamentos
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {getSUVEquipments().map((equipment, index) => (
              <div key={index} className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                {equipment}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderTruckInfo = () => (
    <div className="space-y-4">
      {/* Especificações do Caminhão */}
      {(vehicle.gvw || vehicle.payload || vehicle.axles) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Truck className="h-5 w-5 mr-2 text-orange-600" />
            Especificações
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vehicle.gvw && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">PBT</div>
                <div className="font-semibold">{vehicle.gvw}kg</div>
              </div>
            )}
            {vehicle.payload && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Carga</div>
                <div className="font-semibold">{vehicle.payload}kg</div>
              </div>
            )}
            {vehicle.axles && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Eixos</div>
                <div className="font-semibold">{vehicle.axles}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderVanInfo = () => (
    <div className="space-y-4">
      {/* Especificações da Van */}
      {(vehicle.passenger_capacity || vehicle.cargo_volume) && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Bus className="h-5 w-5 mr-2 text-red-600" />
            Especificações
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.passenger_capacity && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Passageiros</div>
                <div className="font-semibold">{vehicle.passenger_capacity}</div>
              </div>
            )}
            {vehicle.cargo_volume && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Volume de Carga</div>
                <div className="font-semibold">{vehicle.cargo_volume}m³</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const getCarEquipments = () => {
    const equipments = [];
    if (vehicle.air_conditioning) equipments.push('Ar Condicionado');
    if (vehicle.abs) equipments.push('ABS');
    if (vehicle.airbag_driver) equipments.push('Airbag Motorista');
    if (vehicle.airbag_passenger) equipments.push('Airbag Passageiro');
    if (vehicle.airbag_side) equipments.push('Airbag Lateral');
    if (vehicle.airbag_curtain) equipments.push('Airbag Cortina');
    if (vehicle.power_steering) equipments.push('Direção Hidráulica');
    if (vehicle.electric_windows) equipments.push('Vidros Elétricos');
    if (vehicle.electric_mirrors) equipments.push('Retrovisores Elétricos');
    if (vehicle.central_locking) equipments.push('Travas Centrais');
    if (vehicle.alarm_system) equipments.push('Alarme');
    if (vehicle.immobilizer) equipments.push('Imobilizador');
    if (vehicle.bluetooth) equipments.push('Bluetooth');
    if (vehicle.usb_port) equipments.push('Porta USB');
    if (vehicle.aux_input) equipments.push('Entrada AUX');
    if (vehicle.navigation_system) equipments.push('GPS/Navegação');
    if (vehicle.parking_sensors) equipments.push('Sensor de Ré');
    if (vehicle.rearview_camera) equipments.push('Câmera de Ré');
    if (vehicle.leather_seats) equipments.push('Bancos de Couro');
    if (vehicle.heated_seats) equipments.push('Bancos Aquecidos');
    if (vehicle.ventilated_seats) equipments.push('Bancos Ventilados');
    if (vehicle.sunroof) equipments.push('Teto Solar');
    if (vehicle.xenon_lights) equipments.push('Faróis Xenon');
    if (vehicle.led_lights) equipments.push('Faróis LED');
    if (vehicle.fog_lights) equipments.push('Faróis de Neblina');
    if (vehicle.alloy_wheels) equipments.push('Rodas de Liga');
    if (vehicle.spare_wheel) equipments.push('Estepe');
    if (vehicle.traction_control) equipments.push('Controle de Tração');
    if (vehicle.stability_control) equipments.push('Controle de Estabilidade');
    if (vehicle.hill_assist) equipments.push('Assistente de Subida');
    return equipments;
  };

  const getMotorcycleEquipments = () => {
    const equipments = [];
    if (vehicle.abs_moto) equipments.push('ABS');
    if (vehicle.traction_control_moto) equipments.push('Controle de Tração');
    if (vehicle.cruise_control) equipments.push('Piloto Automático');
    if (vehicle.heated_grips) equipments.push('Grips Aquecidos');
    if (vehicle.quick_shifter) equipments.push('Quick Shifter');
    if (vehicle.launch_control) equipments.push('Launch Control');
    if (vehicle.wheelie_control) equipments.push('Controle de Cavalo de Pau');
    if (vehicle.cornering_abs) equipments.push('ABS em Curvas');
    if (vehicle.lean_angle_sensor) equipments.push('Sensor de Inclinação');
    if (vehicle.tire_pressure_monitoring) equipments.push('Monitor de Pressão dos Pneus');
    if (vehicle.passenger_seat) equipments.push('Banco do Passageiro');
    if (vehicle.passenger_pegs) equipments.push('Pegs do Passageiro');
    if (vehicle.passenger_backrest) equipments.push('Encosto do Passageiro');
    if (vehicle.saddlebags) equipments.push('Bagagens Laterais');
    if (vehicle.top_case) equipments.push('Bauleto');
    if (vehicle.crash_protection) equipments.push('Proteção de Queda');
    return equipments;
  };

  const getSUVEquipments = () => {
    const equipments = [];
    if (vehicle.differential_lock) equipments.push('Bloqueio do Diferencial');
    if (vehicle.low_range) equipments.push('Redução');
    if (vehicle.hill_descent_control) equipments.push('Controle de Descida');
    if (vehicle.roof_rails) equipments.push('Grilhas no Teto');
    if (vehicle.third_row_seating) equipments.push('Terceira Fileira');
    if (vehicle.power_liftgate) equipments.push('Porta-malas Elétrico');
    if (vehicle.panoramic_sunroof) equipments.push('Teto Solar Panorâmico');
    if (vehicle.running_boards) equipments.push('Degraus Laterais');
    return equipments;
  };

  if (!vehicle.vehicle_type) {
    return null;
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Cabeçalho do Tipo */}
      <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
        {getVehicleTypeIcon(vehicle.vehicle_type)}
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {getVehicleTypeName(vehicle.vehicle_type)}
          </h3>
          {vehicle.car_body_type && (
            <p className="text-sm text-gray-600 capitalize">
              {vehicle.car_body_type.replace('_', ' ')}
            </p>
          )}
          {vehicle.motorcycle_category && (
            <p className="text-sm text-gray-600 capitalize">
              {vehicle.motorcycle_category.replace('_', ' ')}
            </p>
          )}
          {vehicle.suv_category && (
            <p className="text-sm text-gray-600 capitalize">
              {vehicle.suv_category.replace('_', ' ')}
            </p>
          )}
          {vehicle.truck_category && (
            <p className="text-sm text-gray-600 capitalize">
              {vehicle.truck_category.replace('_', ' ')}
            </p>
          )}
          {vehicle.van_category && (
            <p className="text-sm text-gray-600 capitalize">
              {vehicle.van_category.replace('_', ' ')}
            </p>
          )}
        </div>
      </div>

      {/* Informações Específicas */}
      {vehicle.vehicle_type === 'car' && renderCarInfo()}
      {vehicle.vehicle_type === 'motorcycle' && renderMotorcycleInfo()}
      {vehicle.vehicle_type === 'suv' && renderSUVInfo()}
      {vehicle.vehicle_type === 'truck' && renderTruckInfo()}
      {vehicle.vehicle_type === 'van' && renderVanInfo()}
    </div>
  );
};
