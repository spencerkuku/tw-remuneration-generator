import React from 'react';
import { Calculator, Percent, Plus, Trash2 } from 'lucide-react';
import { useReceiptFormContext } from '../contexts/ReceiptFormContext';
import { formatCurrency } from '../utils/formatters';

export const CalculationForm: React.FC = () => {
  const {
    receiptData,
    setReceiptData,
    installments,
    totalRatio,
    totals,
    handleAddInstallment,
    handleRemoveInstallment,
    handleRatioChange,
  } = useReceiptFormContext();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <Calculator className="w-5 h-5 text-indigo-500" />
        金額與稅務計算
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">支領金額 (NT$)</label>
          <input
            type="number"
            value={receiptData.amount || ''}
            onChange={(e) => setReceiptData({ ...receiptData, amount: Number(e.target.value) })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="請輸入總金額"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">身分國籍</label>
            <select
              value={receiptData.nationality}
              onChange={(e) => setReceiptData({ ...receiptData, nationality: e.target.value as typeof receiptData.nationality })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="domestic">本國籍</option>
              <option value="foreign_over_183">外國籍在台滿 183 天</option>
              <option value="foreign_under_183">外國籍在台未滿 183 天</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">所得類別</label>
            <select
              value={receiptData.incomeType}
              onChange={(e) => setReceiptData({ ...receiptData, incomeType: e.target.value as typeof receiptData.incomeType })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="50">50 薪資所得</option>
              <option value="9A">9A 執行業務所得</option>
              <option value="9B">9B 稿費</option>
              <option value="92">92 其他所得</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <input
            type="checkbox"
            id="hasLaborInsurance"
            checked={receiptData.hasLaborInsurance}
            onChange={(e) => setReceiptData({ ...receiptData, hasLaborInsurance: e.target.checked })}
            className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
          />
          <label htmlFor="hasLaborInsurance" className="text-sm text-slate-700">
            已提供職業工會健保加保證明 (免扣二代健保)
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 mt-4">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-slate-700">分期設定 (比例)</label>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${totalRatio === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              總計: {totalRatio}%
            </span>
          </div>

          <div className="space-y-3">
            {installments.map((inst, index) => (
              <div key={inst.id} className="flex items-center gap-2">
                <div className="flex-none w-16 text-sm text-slate-500 font-medium">第 {index + 1} 期</div>
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={inst.ratio === 0 ? '' : inst.ratio}
                    onChange={(e) => handleRatioChange(inst.id, Number(e.target.value))}
                    className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                  <Percent className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
                <button
                  onClick={() => handleRemoveInstallment(inst.id)}
                  disabled={installments.length <= 1}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleAddInstallment}
            className="mt-4 w-full flex items-center justify-center gap-2 py-2 px-4 border border-dashed border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
          >
            <Plus className="w-4 h-4" />
            新增一期
          </button>
        </div>

        <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <div className="text-slate-500">總支領金額：</div>
            <div className="text-right font-mono text-slate-900">{formatCurrency(totals.amount)}</div>

            <div className="text-slate-500">總代扣所得稅：</div>
            <div className="text-right font-mono text-rose-600">{totals.tax > 0 ? `-${formatCurrency(totals.tax)}` : '0'}</div>

            <div className="text-slate-500">總二代健保：</div>
            <div className="text-right font-mono text-rose-600">{totals.nhi > 0 ? `-${formatCurrency(totals.nhi)}` : '0'}</div>

            <div className="col-span-2 border-t border-slate-200 my-1"></div>

            <div className="text-slate-700 font-bold">總支領淨額：</div>
            <div className="text-right font-mono font-bold text-indigo-700 text-lg">{formatCurrency(totals.net)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
