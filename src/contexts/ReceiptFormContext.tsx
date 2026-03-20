import React, { createContext, useContext } from 'react';
import type { ActiveTab, Installment, ReceiptData, Totals } from '../types/receipt';

interface ReceiptFormContextValue {
  activeTab: ActiveTab;
  receiptData: ReceiptData;
  setReceiptData: (value: ReceiptData | ((prev: ReceiptData) => ReceiptData)) => void;
  installments: Installment[];
  totalRatio: number;
  totals: Totals;
  handleAddInstallment: () => void;
  handleRemoveInstallment: (id: string) => void;
  handleRatioChange: (id: string, newRatio: number) => void;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => void;
  fileInputFrontRef: React.RefObject<HTMLInputElement | null>;
  fileInputBackRef: React.RefObject<HTMLInputElement | null>;
}

const ReceiptFormContext = createContext<ReceiptFormContextValue | undefined>(undefined);

export const ReceiptFormProvider: React.FC<{
  value: ReceiptFormContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => {
  return <ReceiptFormContext.Provider value={value}>{children}</ReceiptFormContext.Provider>;
};

export const useReceiptFormContext = () => {
  const context = useContext(ReceiptFormContext);

  if (!context) {
    throw new Error('useReceiptFormContext must be used within ReceiptFormProvider');
  }

  return context;
};

export type { ReceiptFormContextValue };
