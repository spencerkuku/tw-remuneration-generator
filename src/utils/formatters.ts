export const formatCurrency = (num: number) => {
  return new Intl.NumberFormat('zh-TW', { 
    style: 'currency', 
    currency: 'TWD', 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  }).format(num);
};
