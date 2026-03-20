export type ActiveTab = 'trial' | 'real';

export type Nationality = 'domestic' | 'foreign_over_183' | 'foreign_under_183';

export type IncomeType = '50' | '9A' | '9B' | '92';

export type PaymentMethod = '現金' | '匯款' | '支票' | '禮券';

export interface Installment {
  id: string;
  ratio: number;
}

export interface ReceiptData {
  payerName: string;
  date: string;
  payeeName: string;
  payeeId: string;
  payeeAddress: string;
  payeePhone: string;
  description: string;
  periodStart: string;
  periodEnd: string;
  bankName: string;
  bankBranch: string;
  accountNumber: string;
  accountName: string;
  paymentMethod: PaymentMethod;
  amount: number;
  incomeType: IncomeType;
  nationality: Nationality;
  hasLaborInsurance: boolean;
  idFrontImage: string;
  idBackImage: string;
}

export interface CalculatedRow {
  id: string;
  index: number;
  ratio: number;
  amount: number;
  tax: number;
  nhi: number;
  net: number;
}

export interface Totals {
  amount: number;
  tax: number;
  nhi: number;
  net: number;
}
