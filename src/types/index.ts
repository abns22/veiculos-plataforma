export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: number;
  name: string;
  email: string;
  phone?: string;
  cnpj?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  description?: string;
  logo_url?: string;
  website?: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  is_active: boolean;
  is_verified: boolean;
  plan?: Plan;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: number;
  name: string;
  description?: string;
  price: number;
  vehicle_limit: number;
  featured_vehicles: number;
  analytics: boolean;
  priority_support: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Vehicle {
  id: number;
  company_id?: number;
  company?: Company;
  user_id?: number;
  user?: User;
  creator_type: 'company' | 'user';
  creator_name: string;
  creator_id: number;
  title: string;
  description?: string;
  vehicle_type: 'car' | 'motorcycle' | 'suv' | 'truck' | 'van' | 'bus' | 'other';
  brand: string;
  model: string;
  year: number;
  mileage?: number;
  fuel_type?: string;
  transmission?: string;
  color?: string;
  doors?: number;
  price: number;
  is_featured: boolean;
  is_active: boolean;
  views_count: number;
  whatsapp_contact_count?: number;
  images: string[];
  
  // Campos específicos para Carros
  car_body_type?: 'hatchback' | 'sedan' | 'coupe' | 'convertible' | 'wagon' | 'pickup' | 'suv' | 'crossover';
  engine_displacement?: number; // em litros (ex: 1.6)
  engine_power?: number; // em cv
  engine_torque?: number; // em Nm
  acceleration_0_100?: number; // em segundos
  max_speed?: number; // em km/h
  fuel_consumption_city?: number; // km/l
  fuel_consumption_highway?: number; // km/l
  fuel_tank_capacity?: number; // em litros
  trunk_volume?: number; // em litros
  ground_clearance?: number; // em mm
  wheelbase?: number; // em mm
  weight?: number; // em kg
  seating_capacity?: number;
  air_conditioning?: boolean;
  power_steering?: boolean;
  abs?: boolean;
  airbag_driver?: boolean;
  airbag_passenger?: boolean;
  airbag_side?: boolean;
  airbag_curtain?: boolean;
  traction_control?: boolean;
  stability_control?: boolean;
  hill_assist?: boolean;
  parking_sensors?: boolean;
  rearview_camera?: boolean;
  bluetooth?: boolean;
  usb_port?: boolean;
  aux_input?: boolean;
  navigation_system?: boolean;
  sunroof?: boolean;
  leather_seats?: boolean;
  heated_seats?: boolean;
  ventilated_seats?: boolean;
  electric_windows?: boolean;
  electric_mirrors?: boolean;
  central_locking?: boolean;
  alarm_system?: boolean;
  immobilizer?: boolean;
  xenon_lights?: boolean;
  led_lights?: boolean;
  fog_lights?: boolean;
  alloy_wheels?: boolean;
  spare_wheel?: boolean;
  
  // Campos específicos para Motos
  motorcycle_category?: 'street' | 'sport' | 'cruiser' | 'touring' | 'dirt' | 'scooter' | 'electric';
  engine_cylinders?: number;
  engine_stroke?: '2-stroke' | '4-stroke';
  cooling_system?: 'air' | 'liquid' | 'oil';
  starter_type?: 'electric' | 'kick' | 'both';
  front_suspension?: string;
  rear_suspension?: string;
  front_brake?: string;
  rear_brake?: string;
  front_tire_size?: string;
  rear_tire_size?: string;
  fuel_capacity?: number; // em litros
  seat_height?: number; // em mm
  dry_weight?: number; // em kg
  wet_weight?: number; // em kg
  wheel_type?: 'spoke' | 'cast' | 'forged';
  exhaust_system?: string;
  instrument_cluster?: 'analog' | 'digital' | 'mixed';
  lighting_system?: 'halogen' | 'led' | 'xenon';
  storage_capacity?: number; // em litros
  passenger_seat?: boolean;
  passenger_pegs?: boolean;
  passenger_backrest?: boolean;
  saddlebags?: boolean;
  top_case?: boolean;
  crash_protection?: boolean;
  heated_grips?: boolean;
  cruise_control?: boolean;
  traction_control_moto?: boolean;
  abs_moto?: boolean;
  quick_shifter?: boolean;
  launch_control?: boolean;
  wheelie_control?: boolean;
  cornering_abs?: boolean;
  lean_angle_sensor?: boolean;
  tire_pressure_monitoring?: boolean;
  
  // Campos específicos para SUVs
  suv_category?: 'compact' | 'mid-size' | 'full-size' | 'luxury' | 'off-road';
  off_road_capability?: '2wd' | '4wd' | 'awd';
  differential_lock?: boolean;
  low_range?: boolean;
  hill_descent_control?: boolean;
  terrain_modes?: string[];
  roof_rails?: boolean;
  towing_capacity?: number; // em kg
  payload_capacity?: number; // em kg
  third_row_seating?: boolean;
  power_liftgate?: boolean;
  panoramic_sunroof?: boolean;
  running_boards?: boolean;
  
  // Campos específicos para Caminhões
  truck_category?: 'light' | 'medium' | 'heavy' | 'extra-heavy';
  truck_type?: 'pickup' | 'box_truck' | 'flatbed' | 'tanker' | 'dump' | 'crane' | 'tow';
  gvw?: number; // Peso bruto total em kg
  payload?: number; // Capacidade de carga em kg
  engine_type?: 'diesel' | 'gasoline' | 'electric' | 'hybrid';
  transmission_type?: 'manual' | 'automatic' | 'semi-automatic';
  axles?: number;
  wheel_drive?: '4x2' | '4x4' | '6x2' | '6x4' | '8x4' | '10x4';
  sleeper_cab?: boolean;
  air_suspension?: boolean;
  cruise_control_truck?: boolean;
  
  // Campos específicos para Vans/Ônibus
  van_category?: 'passenger' | 'cargo' | 'minibus' | 'full-size';
  passenger_capacity?: number;
  cargo_volume?: number; // em m³
  sliding_door?: boolean;
  ramp_access?: boolean;
  wheelchair_accessible?: boolean;
  
  // Campos comuns adicionais
  vehicle_condition?: 'new' | 'used' | 'salvage' | 'rebuilt';
  ownership_history?: number; // número de proprietários anteriores
  accident_history?: boolean;
  maintenance_history?: boolean;
  warranty_remaining?: number; // em meses
  inspection_valid?: boolean;
  registration_status?: 'valid' | 'expired' | 'suspended';
  financing_available?: boolean;
  trade_in_accepted?: boolean;
  
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: number;
  vehicle_id: number;
  vehicle?: Vehicle;
  company_id: number;
  company?: Company;
  user_id?: number;
  user?: User;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  contact_type: 'interest' | 'question' | 'visit';
  status: 'new' | 'contacted' | 'converted' | 'lost';
  created_at: string;
}

export interface Favorite {
  id: number;
  user_id: number;
  vehicle_id: number;
  vehicle?: Vehicle;
  created_at: string;
}

// Enums movidos para definição única abaixo

// ContentType movido para definição única abaixo

export interface Report {
  id: number;
  user_id: number;
  user?: User;
  content_id: number;
  content_type: ContentType;
  vehicle?: Vehicle;
  real_estate?: any; // Tipo para imóvel
  land?: any; // Tipo para terreno
  report_type: ReportType;
  description: string;
  status: ReportStatus;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface SearchFilters {
  search?: string;
  brand?: string;
  model?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  fuel_type?: string;
  transmission?: string;
  color?: string;
  doors?: number;
  city?: string;
  state?: string;
  mileage_max?: number;
  featured?: boolean;
  sort_by?: 'price' | 'year' | 'mileage' | 'created_at' | 'views';
  sort_order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export interface Pagination {
  page: number;
  per_page: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  pagination?: Pagination;
}

export interface AuthContextType {
  user: User | Company | null;
  userType: 'user' | 'company' | null;
  token: string | null;
  login: (email: string, password: string, type: 'user' | 'company') => Promise<void>;
  register: (data: any, type: 'user' | 'company') => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export interface SearchSuggestion {
  text: string;
  type: 'vehicle' | 'brand' | 'model';
}

export interface RealEstate {
  id: number;
  company_id: number;
  company?: Company;
  title: string;
  description?: string;
  property_type?: string; // apartment, house, store, warehouse, etc.
  built_area_sqm?: number;
  usable_area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  parking_spaces?: number;
  floor_number?: number;
  hoa_fee?: number; // condomínio
  iptu?: number;
  has_balcony: boolean;
  has_suite: boolean;
  has_elevator: boolean;
  has_pool: boolean;
  has_barbecue: boolean;
  floor_type?: string;
  finish_level?: string;
  address?: string;
  proximity_notes?: string;
  has_habite_se: boolean;
  registry_info?: string;
  documents: string[];
  images: string[];
  videos: string[];
  price_total?: number;
  is_featured: boolean;
  is_active: boolean;
  views_count: number;
  whatsapp_contact_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Land {
  id: number;
  company_id: number;
  company?: Company;
  title: string;
  description?: string;
  total_area_sqm?: number;
  front_m?: number;
  back_m?: number;
  zoning?: string; // residencial, comercial, rural, industrial
  soil_type?: string;
  has_water: boolean;
  has_electricity: boolean;
  has_sewage: boolean;
  has_paving: boolean;
  has_sanitation: boolean;
  distances_notes?: string;
  iptu_estimated?: number;
  documents: string[];
  images: string[];
  videos: string[];
  price_total?: number;
  price_per_sqm?: number;
  status: 'for_sale' | 'exchange' | 'reserved';
  financing_available: boolean;
  financing_details?: string;
  is_featured: boolean;
  is_active: boolean;
  views_count: number;
  whatsapp_contact_count?: number;
  completeness?: number;
  created_at: string;
  updated_at: string;
}

export interface Sponsor {
  id: number;
  name: string;
  email: string;
  phone?: string;
  logo_url?: string;
  website?: string;
  description?: string;
  category: 'official' | 'sponsor';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PropertyFilters {
  search?: string;
  property_type?: string;
  bedrooms_min?: number;
  bedrooms_max?: number;
  bathrooms_min?: number;
  bathrooms_max?: number;
  price_min?: number;
  price_max?: number;
  area_min?: number;
  area_max?: number;
  city?: string;
  state?: string;
  featured?: boolean;
  has_balcony?: boolean;
  has_suite?: boolean;
  has_elevator?: boolean;
  has_pool?: boolean;
  has_parking?: boolean;
  sort_by?: 'price' | 'area' | 'bedrooms' | 'created_at' | 'views';
  sort_order?: 'asc' | 'desc';
  page?: number;
}

export interface LandFilters {
  search?: string;
  zoning?: string;
  area_min?: number;
  area_max?: number;
  price_min?: number;
  price_max?: number;
  city?: string;
  state?: string;
  featured?: boolean;
  has_water?: boolean;
  has_electricity?: boolean;
  has_sewage?: boolean;
  has_paving?: boolean;
  financing_available?: boolean;
  sort_by?: 'price' | 'area' | 'created_at' | 'views';
  sort_order?: 'asc' | 'desc';
  page?: number;
}

export enum ContentType {
  Vehicle = 'vehicle',
  RealEstate = 'real_estate',
  Land = 'land'
}

export enum ReportType {
  FRAUD = 'fraud',
  INAPPROPRIATE_CONTENT = 'inappropriate_content',
  MISLEADING_INFO = 'misleading_info',
  DUPLICATE = 'duplicate',
  OTHER = 'other'
}

export enum ReportStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed'
}

export interface Report {
  id: number;
  user_id: number;
  user?: User;
  content_id: number;
  content_type: ContentType;
  report_type: ReportType;
  description: string;
  status: ReportStatus;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}


export interface RealEstate {
  id: number;
  company_id: number;
  company?: Company;
  title: string;
  description?: string;
  property_type?: string;
  built_area_sqm?: number;
  usable_area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  parking_spaces?: number;
  floor_number?: number;
  hoa_fee?: number;
  iptu?: number;
  has_balcony: boolean;
  has_suite: boolean;
  has_elevator: boolean;
  has_pool: boolean;
  has_barbecue: boolean;
  floor_type?: string;
  finish_level?: string;
  address?: string;
  proximity_notes?: string;
  has_habite_se: boolean;
  registry_info?: string;
  documents: string[];
  visit_availability?: string;
  images: string[];
  videos: string[];
  price_total?: number;
  is_featured: boolean;
  is_active: boolean;
  views_count: number;
  whatsapp_contact_count?: number;
  completeness?: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  reviewer_id: number;
  reviewer?: User;
  reviewed_company_id?: number;
  reviewed_company?: Company;
  reviewed_user_id?: number;
  reviewed_user?: User;
  rating: number;
  title?: string;
  comment?: string;
  is_verified: boolean;
  is_public: boolean;
  is_moderated: boolean;
  moderation_status: 'pending' | 'approved' | 'rejected' | 'reported';
  moderation_reason?: string;
  moderated_by?: number;
  moderated_at?: string;
  report_count: number;
  last_reported_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewReport {
  id: number;
  review_id: number;
  review?: Review;
  reporter_id: number;
  reporter?: User;
  reason: 'spam' | 'inappropriate' | 'fake' | 'other' | 'removal_request';
  description?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: number;
  reviewed_at?: string;
  admin_notes?: string;
  created_at: string;
}

// Exportar tipos VIP
export * from './vip';