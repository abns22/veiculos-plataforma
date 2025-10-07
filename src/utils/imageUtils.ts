/**
 * Utilitário para construir URLs de imagens corretamente
 * Funciona tanto em desenvolvimento quanto em produção
 */

// Função para obter a URL base da API
const getApiBaseUrl = (): string => {
  // Em desenvolvimento, usar localhost
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:5000';
  }
  
  // Em produção, usar a URL do servidor
  // Você pode configurar isso via variável de ambiente
  return process.env.REACT_APP_API_URL || 'https://seu-dominio.pythonanywhere.com';
};

/**
 * Constrói a URL completa de uma imagem
 * @param imagePath - Caminho da imagem (ex: "uploads/image.jpg")
 * @returns URL completa da imagem
 */
export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) return '';
  
  // Se já é uma URL completa, retornar como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Se começa com uploads/, usar a URL base
  if (imagePath.startsWith('uploads/')) {
    return `${getApiBaseUrl()}/${imagePath}`;
  }
  
  // Se não tem prefixo, adicionar uploads/
  return `${getApiBaseUrl()}/uploads/${imagePath}`;
};

/**
 * Constrói a URL de uma imagem de veículo
 * @param imagePath - Caminho da imagem do veículo
 * @returns URL completa da imagem
 */
export const getVehicleImageUrl = (imagePath: string): string => {
  if (!imagePath) return '';
  
  // Se já é uma URL completa, retornar como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Para veículos, as imagens já vêm com o caminho completo
  return imagePath;
};

/**
 * Constrói a URL de uma imagem de imóvel ou terreno
 * @param imagePath - Caminho da imagem
 * @returns URL completa da imagem
 */
export const getPropertyImageUrl = (imagePath: string): string => {
  return getImageUrl(imagePath);
};
