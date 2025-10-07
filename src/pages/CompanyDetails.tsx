import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { ArrowLeft, MapPin, Phone, Mail, Globe, MessageCircle } from 'lucide-react';
import { companyService } from '../services/api';
import { Vehicle } from '../types';

export const CompanyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  // Buscar detalhes da empresa
  const { data: company, isLoading: isLoadingCompany } = useQuery(
    ['company', id],
    () => companyService.getCompany(Number(id)),
    {
      select: (response) => response.data,
      enabled: !!id,
    }
  );

  // Buscar veículos da empresa
  const { data: vehiclesData, isLoading: isLoadingVehicles } = useQuery(
    ['company-vehicles', id, page],
    () => companyService.getCompanyVehicles(Number(id), { page, per_page: 12 }),
    {
      select: (response) => response.data,
      enabled: !!id,
    }
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  if (isLoadingCompany) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Empresa não encontrada</h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informações da Empresa */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <div className="text-center mb-6">
                {company.logo_url ? (
                  <img
                    src={company.logo_url}
                    alt={company.name}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-primary-100 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">
                      {company.name.charAt(0)}
                    </span>
                  </div>
                )}
                <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
                {company.is_verified && (
                  <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mt-2">
                    ✓ Verificada
                  </span>
                )}
              </div>

              {/* Informações de Contato */}
              <div className="space-y-4">
                {company.address && (
                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 mr-3 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Endereço</p>
                      <p className="text-gray-900">{company.address}</p>
                      {company.city && company.state && (
                        <p className="text-gray-600">{company.city}, {company.state}</p>
                      )}
                    </div>
                  </div>
                )}

                {company.phone && (
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Telefone</p>
                      <p className="text-gray-900">{company.phone}</p>
                    </div>
                  </div>
                )}

                {company.whatsapp && (
                  <div className="flex items-center">
                    <MessageCircle className="h-5 w-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">WhatsApp</p>
                      <a
                        href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 hover:text-green-700"
                      >
                        {company.whatsapp}
                      </a>
                    </div>
                  </div>
                )}

                {company.email && (
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <a
                        href={`mailto:${company.email}`}
                        className="text-gray-900 hover:text-primary-600"
                      >
                        {company.email}
                      </a>
                    </div>
                  </div>
                )}

                {company.website && (
                  <div className="flex items-center">
                    <Globe className="h-5 w-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Website</p>
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700"
                      >
                        {company.website}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Redes Sociais */}
              {(company.instagram || company.facebook) && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Redes Sociais</h3>
                  <div className="flex space-x-4">
                    {company.instagram && (
                      <a
                        href={`https://instagram.com/${company.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 hover:text-pink-700"
                      >
                        Instagram
                      </a>
                    )}
                    {company.facebook && (
                      <a
                        href={`https://facebook.com/${company.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Facebook
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Descrição */}
            {company.description && (
              <div className="card p-6 mt-6">
                <h3 className="text-lg font-semibold mb-4">Sobre a Empresa</h3>
                <p className="text-gray-700 whitespace-pre-line">
                  {company.description}
                </p>
              </div>
            )}
          </div>

          {/* Veículos da Empresa */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6">
                Veículos ({vehiclesData?.pagination?.total || 0})
              </h2>

              {isLoadingVehicles ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : vehiclesData?.vehicles?.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {vehiclesData.vehicles.map((vehicle: Vehicle) => (
                      <div
                        key={vehicle.id}
                        className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                      >
                        <div className="relative">
                          {vehicle.images && vehicle.images.length > 0 ? (
                            <img
                              src={vehicle.images[0]}
                              alt={vehicle.title}
                              className="w-full h-48 object-cover"
                            />
                          ) : (
                            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-400">Sem imagem</span>
                            </div>
                          )}
                          {vehicle.is_featured && (
                            <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                              Destaque
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                            {vehicle.title}
                          </h3>
                          <div className="text-sm text-gray-600 mb-2">
                            {vehicle.year} • {vehicle.brand} {vehicle.model}
                          </div>
                          <div className="text-lg font-bold text-primary-600">
                            {formatPrice(vehicle.price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Paginação */}
                  {vehiclesData.pagination && vehiclesData.pagination.pages > 1 && (
                    <div className="mt-8 flex justify-center">
                      <div className="flex space-x-2">
                        {vehiclesData.pagination.has_prev && (
                          <button
                            onClick={() => setPage(page - 1)}
                            className="btn-secondary"
                          >
                            Anterior
                          </button>
                        )}
                        <span className="px-4 py-2 text-gray-600">
                          Página {vehiclesData.pagination.page} de {vehiclesData.pagination.pages}
                        </span>
                        {vehiclesData.pagination.has_next && (
                          <button
                            onClick={() => setPage(page + 1)}
                            className="btn-secondary"
                          >
                            Próxima
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">Nenhum veículo encontrado</p>
                  <p className="text-gray-400">Esta empresa ainda não possui veículos cadastrados</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
