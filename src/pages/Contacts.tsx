import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { MessageSquare, Eye, Trash2, Calendar, User, Mail, Phone } from 'lucide-react';
import { contactService } from '../services/api';
import { Contact } from '../types';
import toast from 'react-hot-toast';

export const Contacts: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Buscar contatos
  const { data: contactsData, isLoading } = useQuery(
    ['contacts', page],
    () => contactService.getContacts({ page, per_page: 20 }),
    {
      select: (response) => response.data,
    }
  );

  // Buscar estatísticas
  const { data: statsData } = useQuery(
    'contact-stats',
    () => contactService.getContactStats(),
    {
      select: (response) => response.data,
    }
  );

  // Mutação para deletar contato
  const deleteContactMutation = useMutation(
    (contactId: number) => contactService.deleteContact(contactId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['contacts']);
        queryClient.invalidateQueries(['contact-stats']);
        toast.success('Contato removido com sucesso');
        setSelectedContact(null);
      },
      onError: () => {
        toast.error('Erro ao remover contato');
      }
    }
  );

  const handleDeleteContact = (contactId: number) => {
    if (window.confirm('Deseja remover este contato?')) {
      deleteContactMutation.mutate(contactId);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-yellow-100 text-yellow-800';
      case 'contacted':
        return 'bg-blue-100 text-blue-800';
      case 'converted':
        return 'bg-green-100 text-green-800';
      case 'lost':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'new':
        return 'Novo';
      case 'contacted':
        return 'Contatado';
      case 'converted':
        return 'Convertido';
      case 'lost':
        return 'Perdido';
      default:
        return status;
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'interest':
        return 'Interesse';
      case 'question':
        return 'Pergunta';
      case 'visit':
        return 'Visita';
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Meus Contatos
          </h1>
          <p className="text-gray-600 mt-2">
            Histórico de contatos e leads recebidos.
          </p>
        </div>

        {/* Estatísticas */}
        {statsData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsData.total_contacts}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                  <User className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Novos</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsData.by_status?.new || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <Phone className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Contatados</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsData.by_status?.contacted || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100 text-green-600">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Convertidos</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsData.by_status?.converted || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lista de Contatos */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  <div className="w-20 h-6 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : contactsData?.contacts?.length > 0 ? (
          <>
            <div className="space-y-4">
              {contactsData.contacts.map((contact: Contact) => (
                <div key={contact.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {contact.name}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-1" />
                            {contact.email}
                          </div>
                          {contact.phone && (
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-1" />
                              {contact.phone}
                            </div>
                          )}
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {formatDate(contact.created_at)}
                          </div>
                        </div>
                        {contact.message && (
                          <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                            {contact.message}
                          </p>
                        )}
                        {contact.vehicle && (
                          <p className="text-sm text-primary-600 mt-1">
                            Veículo: {contact.vehicle.title}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(contact.status)}`}>
                        {getStatusText(contact.status)}
                      </span>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {getTypeText(contact.contact_type)}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedContact(contact)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Ver detalhes"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteContact(contact.id)}
                          className="text-gray-400 hover:text-red-600"
                          title="Remover contato"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            {contactsData.pagination && contactsData.pagination.pages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="flex space-x-2">
                  {contactsData.pagination.has_prev && (
                    <button
                      onClick={() => setPage(page - 1)}
                      className="btn-secondary"
                    >
                      Anterior
                    </button>
                  )}
                  <span className="px-4 py-2 text-gray-600">
                    Página {contactsData.pagination.page} de {contactsData.pagination.pages}
                  </span>
                  {contactsData.pagination.has_next && (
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
            <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum contato ainda
            </h3>
            <p className="text-gray-500 mb-6">
              Quando alguém entrar em contato sobre seus veículos, aparecerá aqui.
            </p>
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="btn-primary"
            >
              Ir para Dashboard
            </button>
          </div>
        )}

        {/* Modal de Detalhes */}
        {selectedContact && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-lg font-semibold">Detalhes do Contato</h3>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* Informações do Contato */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Informações do Contato</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Nome</p>
                      <p className="text-gray-900">{selectedContact.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Email</p>
                      <p className="text-gray-900">{selectedContact.email}</p>
                    </div>
                    {selectedContact.phone && (
                      <div>
                        <p className="text-sm font-medium text-gray-600">Telefone</p>
                        <p className="text-gray-900">{selectedContact.phone}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-600">Data</p>
                      <p className="text-gray-900">{formatDate(selectedContact.created_at)}</p>
                    </div>
                  </div>
                </div>

                {/* Status e Tipo */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Status</h4>
                  <div className="flex space-x-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Status</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedContact.status)}`}>
                        {getStatusText(selectedContact.status)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Tipo</p>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {getTypeText(selectedContact.contact_type)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mensagem */}
                {selectedContact.message && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Mensagem</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700 whitespace-pre-line">
                        {selectedContact.message}
                      </p>
                    </div>
                  </div>
                )}

                {/* Veículo */}
                {selectedContact.vehicle && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Veículo de Interesse</h4>
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900">{selectedContact.vehicle.title}</h5>
                      <p className="text-sm text-gray-600">
                        {selectedContact.vehicle.year} • {selectedContact.vehicle.brand} {selectedContact.vehicle.model}
                      </p>
                      <p className="text-sm text-primary-600 font-medium">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(selectedContact.vehicle.price)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-4">
                <button
                  onClick={() => setSelectedContact(null)}
                  className="btn-secondary"
                >
                  Fechar
                </button>
                <button
                  onClick={() => handleDeleteContact(selectedContact.id)}
                  className="btn-danger"
                >
                  Remover Contato
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
