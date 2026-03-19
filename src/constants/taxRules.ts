export const TAX_RULES = {
  YEAR: 115,
  NHI_RATE: 0.0211,
  
  // 居住者 (183天以上)
  RESIDENT: {
    SALARY: { // 50 薪資所得
      TAX_RATE: 0.05,
      TAX_THRESHOLD: 90501,
      NHI_THRESHOLD: 29500,
    },
    PROFESSIONAL: { // 9A/9B 執行業務所得
      TAX_RATE: 0.10,
      TAX_THRESHOLD: 20010, // > 20010
      NHI_THRESHOLD: 20000, // >= 20000
    }
  },
  
  // 非居住者 (未滿183天)
  NON_RESIDENT: {
    SALARY: { // 50 薪資所得
      BASE_WAGE: 29500,
      BASE_WAGE_MULTIPLIER: 1.5,
      TAX_RATE_LOW: 0.06,
      TAX_RATE_HIGH: 0.18,
    },
    PROFESSIONAL: { // 9A/9B 執行業務所得
      TAX_RATE: 0.20,
    }
  }
};
