import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, Menu, X, User, Building2, Heart, MessageSquare, LogOut, Car, Home, MapPin, ChevronDown, Star } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  const isCompany = userType === 'company';
  const isUser = userType === 'user';
  const isAdmin = user && 'is_admin' in user && user.is_admin;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Veículos</span>
            </div>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Buscar veículos, marcas, modelos..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const query = (e.target as HTMLInputElement).value;
                    navigate(`/search?q=${encodeURIComponent(query)}`);
                  }
                }}
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Navigation - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Categories Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                <span>Categorias</span>
                <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              
              {isCategoriesOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                  <Link
                    to="/search"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsCategoriesOpen(false)}
                  >
                    <Car className="h-4 w-4 mr-3" />
                    Veículos
                  </Link>
                  <Link
                    to="/lands"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsCategoriesOpen(false)}
                  >
                    <MapPin className="h-4 w-4 mr-3" />
                    Terrenos e Lotes
                  </Link>
                  <Link
                    to="/real-estates"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsCategoriesOpen(false)}
                  >
                    <Home className="h-4 w-4 mr-3" />
                    Imóveis
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/search"
              className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Buscar
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {isCompany ? <Building2 className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  <span>{user.name}</span>
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <Link
                      to="/dashboard"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Building2 className="h-4 w-4 mr-3" />
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <User className="h-4 w-4 mr-3" />
                      Perfil
                    </Link>
                    {(isUser || isCompany || isAdmin) && (
                      <>
                        <Link
                          to="/favorites"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Heart className="h-4 w-4 mr-3" />
                          Favoritos
                        </Link>
                        <Link
                          to="/contacts"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <MessageSquare className="h-4 w-4 mr-3" />
                          Contatos
                        </Link>
                        <Link
                          to="/vip-management"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Star className="h-4 w-4 mr-3" />
                          Gestão de Destaques e VIP
                        </Link>
                      </>
                    )}
                    {isAdmin && (
                      <>
                        <hr className="my-1" />
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 font-semibold"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Building2 className="h-4 w-4 mr-3" />
                          Painel Admin
                        </Link>
                        <Link
                          to="/sponsors"
                          className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 font-semibold"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Building2 className="h-4 w-4 mr-3" />
                          Gerenciar Patrocinadores
                        </Link>
                        <Link
                          to="/admin/moderation"
                          className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 font-semibold"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <MessageSquare className="h-4 w-4 mr-3" />
                          Moderação
                        </Link>
                      </>
                    )}
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  Cadastrar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-primary-600 p-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar veículos..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  const query = (e.target as HTMLInputElement).value;
                  navigate(`/search?q=${encodeURIComponent(query)}`);
                }
              }}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              <div className="px-3 py-2 text-gray-500 text-sm font-medium uppercase tracking-wider">
                Categorias
              </div>
              <Link
                to="/search"
                className="flex items-center px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                <Car className="h-5 w-5 mr-3" />
                Veículos
              </Link>
              <Link
                to="/lands"
                className="flex items-center px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                <MapPin className="h-5 w-5 mr-3" />
                Terrenos e Lotes
              </Link>
              <Link
                to="/real-estates"
                className="flex items-center px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home className="h-5 w-5 mr-3" />
                Imóveis
              </Link>
              
              <div className="border-t border-gray-200 my-2"></div>
              
              <Link
                to="/search"
                className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Buscar
              </Link>

              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Perfil
                  </Link>
                  {(isUser || isCompany || isAdmin) && (
                    <>
                      <Link
                        to="/favorites"
                        className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Favoritos
                      </Link>
                      <Link
                        to="/contacts"
                        className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Contatos
                      </Link>
                      <Link
                        to="/vip-management"
                        className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Gestão de Destaques e VIP
                      </Link>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <Link
                        to="/admin"
                        className="block px-3 py-2 text-red-700 hover:text-red-800 rounded-md text-base font-semibold"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Painel Admin
                      </Link>
                      <Link
                        to="/admin/moderation"
                        className="block px-3 py-2 text-red-700 hover:text-red-800 rounded-md text-base font-semibold"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Moderação
                      </Link>
                    </>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                  >
                    Sair
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                  <Link
                    to="/register"
                    className="block px-3 py-2 text-primary-600 hover:text-primary-700 rounded-md text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Cadastrar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
