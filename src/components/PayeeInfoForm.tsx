import React from 'react';
import { Trash2, User } from 'lucide-react';
import { useReceiptFormContext } from '../contexts/ReceiptFormContext';
import { validateTaiwanId } from '../utils/validators';

export const PayeeInfoForm: React.FC = () => {
  const {
    receiptData,
    setReceiptData,
    handleImageUpload,
    fileInputFrontRef,
    fileInputBackRef,
  } = useReceiptFormContext();

  const handleRemoveImage = (side: 'front' | 'back') => {
    setReceiptData((prev) => ({
      ...prev,
      [side === 'front' ? 'idFrontImage' : 'idBackImage']: '',
    }));

    if (side === 'front' && fileInputFrontRef.current) {
      fileInputFrontRef.current.value = '';
    }

    if (side === 'back' && fileInputBackRef.current) {
      fileInputBackRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <User className="w-5 h-5 text-indigo-500" />
        所得人資料
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">姓名</label>
          <input
            type="text"
            value={receiptData.payeeName}
            onChange={(e) => setReceiptData({ ...receiptData, payeeName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="王小明"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">身分證字號 / 居留證號</label>
          <input
            type="text"
            value={receiptData.payeeId}
            onChange={(e) => setReceiptData({ ...receiptData, payeeId: e.target.value })}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none ${
              receiptData.nationality === 'domestic' && receiptData.payeeId && !validateTaiwanId(receiptData.payeeId)
                ? 'border-red-500 focus:ring-red-500'
                : 'border-slate-300'
            }`}
            placeholder="A123456789"
          />
          {receiptData.nationality === 'domestic' && receiptData.payeeId && !validateTaiwanId(receiptData.payeeId) && (
            <p className="text-red-500 text-xs mt-1">格式不正確</p>
          )}
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">戶籍地址</label>
          <input
            type="text"
            value={receiptData.payeeAddress}
            onChange={(e) => setReceiptData({ ...receiptData, payeeAddress: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="台北市信義區..."
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">聯絡電話</label>
          <input
            type="text"
            value={receiptData.payeePhone}
            onChange={(e) => setReceiptData({ ...receiptData, payeePhone: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="0912-345-678"
          />
        </div>
      </div>

      <h3 className="text-sm font-semibold mt-6 mb-3 text-slate-700">匯款資訊</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">銀行名稱</label>
          <input
            type="text"
            value={receiptData.bankName}
            onChange={(e) => setReceiptData({ ...receiptData, bankName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="例如：國泰世華銀行"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">分行名稱</label>
          <input
            type="text"
            value={receiptData.bankBranch}
            onChange={(e) => setReceiptData({ ...receiptData, bankBranch: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="例如：信義分行"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">帳號</label>
          <input
            type="text"
            value={receiptData.accountNumber}
            onChange={(e) => setReceiptData({ ...receiptData, accountNumber: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="請輸入純數字帳號"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">戶名</label>
          <input
            type="text"
            value={receiptData.accountName}
            onChange={(e) => setReceiptData({ ...receiptData, accountName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="通常同所得人姓名"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-2">付款方式</label>
          <div className="flex gap-4">
            {['現金', '匯款', '支票', '禮券'].map((method) => (
              <label key={method} className="flex items-center gap-1.5 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={receiptData.paymentMethod === method}
                  onChange={(e) => setReceiptData({ ...receiptData, paymentMethod: e.target.value as typeof receiptData.paymentMethod })}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                {method}
              </label>
            ))}
          </div>
        </div>
      </div>

      <h3 className="text-sm font-semibold mt-6 mb-3 text-slate-700">證件上傳 (選填，將自動貼入 PDF)</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">身分證正面</label>
          <input
            type="file"
            accept="image/*"
            ref={fileInputFrontRef}
            onChange={(e) => handleImageUpload(e, 'front')}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
          {receiptData.idFrontImage && (
            <div className="mt-2 relative h-24 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
              <img src={receiptData.idFrontImage} alt="Front ID" className="w-full h-full object-contain" />
              <button
                onClick={() => handleRemoveImage('front')}
                className="absolute top-1 right-1 bg-white/80 p-1 rounded-full text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">身分證反面</label>
          <input
            type="file"
            accept="image/*"
            ref={fileInputBackRef}
            onChange={(e) => handleImageUpload(e, 'back')}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
          {receiptData.idBackImage && (
            <div className="mt-2 relative h-24 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
              <img src={receiptData.idBackImage} alt="Back ID" className="w-full h-full object-contain" />
              <button
                onClick={() => handleRemoveImage('back')}
                className="absolute top-1 right-1 bg-white/80 p-1 rounded-full text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
