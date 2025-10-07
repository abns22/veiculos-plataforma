/**
 * Formata um valor numérico como moeda brasileira
 * @param value - Valor numérico para formatar
 * @returns String formatada como moeda (ex: "R$ 1.234,56")
 */
export const formatPrice = (value: number | string | undefined | null): string => {
  if (!value || value === 0) return 'R$ 0,00';
  
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numericValue)) return 'R$ 0,00';
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericValue);
};
