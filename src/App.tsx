import React, { useState, useMemo, useRef } from 'react';
import { Download, Loader2, FileText, Building, Eye, Trash2, ArrowRight, Github } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { TAX_RULES } from './constants/taxRules';
import { validateTaiwanId } from './utils/validators';
import { useLocalStorage } from './hooks/useLocalStorage';
import { formatCurrency } from './utils/formatters';
import { ReceiptTemplate } from './components/ReceiptTemplate';
import { Toaster, toast } from 'react-hot-toast';
import { CalculationForm } from './components/CalculationForm';
import { PayeeInfoForm } from './components/PayeeInfoForm';
import { ReceiptFormProvider, type ReceiptFormContextValue } from './contexts/ReceiptFormContext';
import type { CalculatedRow, Installment, ReceiptData, Totals } from './types/receipt';

const createInitialReceiptData = (): ReceiptData => ({
  payerName: '',
  date: new Date().toISOString().split('T')[0],
  payeeName: '',
  payeeId: '',
  payeeAddress: '',
  payeePhone: '',
  description: '',
  periodStart: '',
  periodEnd: '',
  bankName: '',
  bankBranch: '',
  accountNumber: '',
  accountName: '',
  paymentMethod: '匯款',
  amount: 0,
  incomeType: '9A',
  nationality: 'domestic',
  hasLaborInsurance: false,
  idFrontImage: '',
  idBackImage: ''
});

const createDefaultInstallments = (): Installment[] => [{ id: crypto.randomUUID(), ratio: 100 }];

const addWatermarkToImage = (dataUrl: string, text: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      
      // Draw original image
      ctx.drawImage(img, 0, 0);
      
      // Setup watermark style
      const fontSize = Math.max(24, Math.floor(img.width * 0.05));
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Translate to center and rotate
      ctx.translate(img.width / 2, img.height / 2);
      ctx.rotate(-Math.PI / 6); // -30 degrees
      
      // Draw watermark in a dense grid pattern
      const textMetrics = ctx.measureText(text);
      const stepX = textMetrics.width + fontSize * 2;
      const stepY = fontSize * 4;
      
      // Calculate bounds to ensure we cover the rotated image
      const maxDim = Math.max(img.width, img.height) * 1.5;
      
      for (let x = -maxDim; x <= maxDim; x += stepX) {
        for (let y = -maxDim; y <= maxDim; y += stepY) {
          // Offset alternate rows for a brick-like pattern
          const offsetX = (Math.abs(Math.round(y / stepY)) % 2 === 1) ? stepX / 2 : 0;
          ctx.fillText(text, x + offsetX, y);
        }
      }
      
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = dataUrl;
  });
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'trial' | 'real'>('trial');

  const [trialReceiptData, setTrialReceiptData] = useLocalStorage<ReceiptData>('trialReceiptData', createInitialReceiptData());
  const [trialInstallments, setTrialInstallments] = useLocalStorage<Installment[]>('trialInstallments', createDefaultInstallments());

  const [realReceiptData, setRealReceiptData] = useLocalStorage<ReceiptData>('realReceiptData', createInitialReceiptData());
  const [realInstallments, setRealInstallments] = useLocalStorage<Installment[]>('realInstallments', createDefaultInstallments());

  const receiptData = activeTab === 'trial' ? trialReceiptData : realReceiptData;
  const setReceiptData = activeTab === 'trial' ? setTrialReceiptData : setRealReceiptData;

  const installments = activeTab === 'trial' ? trialInstallments : realInstallments;
  const setInstallments = activeTab === 'trial' ? setTrialInstallments : setRealInstallments;

  const [currentPrintRow, setCurrentPrintRow] = useState<CalculatedRow | null>(null);
  const [previewRowId, setPreviewRowId] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState<string | false>(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const fileInputFrontRef = useRef<HTMLInputElement>(null);
  const fileInputBackRef = useRef<HTMLInputElement>(null);

  const handleAddInstallment = () => {
    setInstallments([...installments, { id: crypto.randomUUID(), ratio: 0 }]);
  };

  const handleRemoveInstallment = (id: string) => {
    if (installments.length <= 1) return;
    setInstallments(installments.filter(inst => inst.id !== id));
  };

  const handleRatioChange = (id: string, newRatio: number) => {
    setInstallments(installments.map(inst => 
      inst.id === id ? { ...inst, ratio: newRatio } : inst
    ));
  };

  const totalRatio = installments.reduce((sum, inst) => sum + (inst.ratio || 0), 0);

  const calculatedData = useMemo<CalculatedRow[]>(() => {
    const totalAmount = receiptData.amount || 0;
    
    return installments.map((inst, index) => {
      const amount = Math.round(totalAmount * ((inst.ratio || 0) / 100));
      let tax = 0;
      let nhi = 0;

      if (receiptData.nationality === 'domestic' || receiptData.nationality === 'foreign_over_183') {
        if (receiptData.incomeType === '50') {
          tax = amount >= TAX_RULES.RESIDENT.SALARY.TAX_THRESHOLD ? Math.floor(amount * TAX_RULES.RESIDENT.SALARY.TAX_RATE) : 0;
          nhi = (amount >= TAX_RULES.RESIDENT.SALARY.NHI_THRESHOLD && !receiptData.hasLaborInsurance) ? Math.round(amount * TAX_RULES.NHI_RATE) : 0;
        } else if (receiptData.incomeType === '9A' || receiptData.incomeType === '9B') {
          tax = amount > TAX_RULES.RESIDENT.PROFESSIONAL.TAX_THRESHOLD ? Math.floor(amount * TAX_RULES.RESIDENT.PROFESSIONAL.TAX_RATE) : 0;
          nhi = (amount >= TAX_RULES.RESIDENT.PROFESSIONAL.NHI_THRESHOLD && !receiptData.hasLaborInsurance) ? Math.round(amount * TAX_RULES.NHI_RATE) : 0;
        }
      } else if (receiptData.nationality === 'foreign_under_183') {
        if (receiptData.incomeType === '50') {
          const threshold = TAX_RULES.NON_RESIDENT.SALARY.BASE_WAGE * TAX_RULES.NON_RESIDENT.SALARY.BASE_WAGE_MULTIPLIER;
          tax = amount <= threshold ? Math.floor(amount * TAX_RULES.NON_RESIDENT.SALARY.TAX_RATE_LOW) : Math.floor(amount * TAX_RULES.NON_RESIDENT.SALARY.TAX_RATE_HIGH);
        } else if (receiptData.incomeType === '9A' || receiptData.incomeType === '92') {
          tax = Math.floor(amount * TAX_RULES.NON_RESIDENT.PROFESSIONAL.TAX_RATE);
        } else if (receiptData.incomeType === '9B') {
          tax = amount > 5000 ? Math.floor(amount * TAX_RULES.NON_RESIDENT.PROFESSIONAL.TAX_RATE) : 0;
        }
      }

      const net = amount - tax - nhi;

      return {
        id: inst.id,
        index: index + 1,
        ratio: inst.ratio,
        amount,
        tax,
        nhi,
        net
      };
    });
  }, [receiptData, installments]);

  const totals = useMemo<Totals>(() => {
    return calculatedData.reduce((acc, curr) => ({
      amount: acc.amount + curr.amount,
      tax: acc.tax + curr.tax,
      nhi: acc.nhi + curr.nhi,
      net: acc.net + curr.net,
    }), { amount: 0, tax: 0, nhi: 0, net: 0 });
  }, [calculatedData]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalDataUrl = reader.result as string;
        const watermarkedDataUrl = await addWatermarkToImage(originalDataUrl, '限定本勞務報酬單使用');
        setReceiptData(prev => ({
          ...prev,
          [side === 'front' ? 'idFrontImage' : 'idBackImage']: watermarkedDataUrl
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPDF = (row: CalculatedRow) => {
    // Validation
    if (receiptData.nationality === 'domestic' && receiptData.payeeId && !validateTaiwanId(receiptData.payeeId)) {
      toast.error('身分證字號格式不正確，請重新確認。');
      return;
    }
    if (totalRatio !== 100) {
      toast.error('分期比例總和必須為 100%，請調整後再下載。');
      return;
    }

    setCurrentPrintRow(row);
    setIsGenerating(row.id);
    
    setTimeout(async () => {
      try {
        const element = document.getElementById('receipt-template-hidden');
        if (!element) return;

        // Temporarily show the element for rendering if it's hidden
        const originalDisplay = element.style.display;
        element.style.display = 'block';

        const canvas = await html2canvas(element, { 
          scale: 4, // 提高解析度以改善列印品質
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });
        
        element.style.display = originalDisplay;

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pdfWidth = 210;
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`勞務報酬單_${receiptData.payeeName || '未命名'}_第${row.index}期.pdf`);
      } catch (error) {
        console.error('PDF generation failed', error);
        toast.error('PDF 產生失敗，請稍後再試。');
      } finally {
        setIsGenerating(false);
        setCurrentPrintRow(null);
      }
    }, 100);
  };

  const handleClearAllData = () => {
    setTrialReceiptData(createInitialReceiptData());
    setTrialInstallments(createDefaultInstallments());
    setRealReceiptData(createInitialReceiptData());
    setRealInstallments(createDefaultInstallments());

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('trialReceiptData');
      window.localStorage.removeItem('trialInstallments');
      window.localStorage.removeItem('realReceiptData');
      window.localStorage.removeItem('realInstallments');
    }

    if (fileInputFrontRef.current) {
      fileInputFrontRef.current.value = '';
    }

    if (fileInputBackRef.current) {
      fileInputBackRef.current.value = '';
    }

    setActiveTab('trial');
    setShowPreview(false);
    setShowImportConfirm(false);
    setCurrentPrintRow(null);
    setPreviewRowId(null);
    setIsGenerating(false);
    setShowClearConfirm(false);
    toast.success('所有資料已清除。');
  };

  const formContextValue: ReceiptFormContextValue = {
    activeTab,
    receiptData,
    setReceiptData,
    installments,
    totalRatio,
    totals,
    handleAddInstallment,
    handleRemoveInstallment,
    handleRatioChange,
    handleImageUpload,
    fileInputFrontRef,
    fileInputBackRef,
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <Toaster position="top-center" />
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="relative text-center space-y-2 mb-8">
          <a
            href="https://github.com/spencerkuku/tw-remuneration-generator"
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-0 top-0 p-2 text-slate-400 hover:text-slate-600 transition-colors flex flex-col items-center gap-1"
            title="查看開源程式碼"
          >
            <Github className="w-6 h-6" />
            <span className="text-[10px] font-medium">Source Code</span>
          </a>
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-full mb-2">
            <FileText className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">勞務報酬單產生器</h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm">
            本表單所填寫之資料僅用於生成勞務報酬單，我們不會儲存您的任何資料。
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-6">
          <button
            onClick={() => {
              setActiveTab('trial');
              setShowPreview(false);
            }}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'trial'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            試算
          </button>
          <button
            onClick={() => setActiveTab('real')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'real'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            真實資料
          </button>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div>
            {activeTab === 'real' && (
              <button
                onClick={() => setShowImportConfirm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                <ArrowRight className="w-4 h-4" />
                從試算帶入金額與分期
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              清除所有資料
            </button>
          </div>
        </div>

        <ReceiptFormProvider value={formContextValue}>
          <div className={`grid grid-cols-1 ${activeTab === 'real' ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto w-full'} gap-6`}>

            {/* Left Column: Basic Info & Payer */}
            <div className="space-y-6">
              <CalculationForm />

              {/* Payer Info */}
              {activeTab === 'real' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                    <Building className="w-5 h-5 text-indigo-500" />
                    給付單位與勞務資訊
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">給付單位 (公司名稱)</label>
                      <input
                        type="text"
                        value={receiptData.payerName}
                        onChange={e => setReceiptData({ ...receiptData, payerName: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="某某股份有限公司"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">勞務內容</label>
                      <input
                        type="text"
                        value={receiptData.description}
                        onChange={e => setReceiptData({ ...receiptData, description: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="例如：專案設計費、顧問費"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-medium text-slate-700 mb-1">期間 (起)</label>
                      <input
                        type="date"
                        value={receiptData.periodStart}
                        onChange={e => setReceiptData({ ...receiptData, periodStart: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-medium text-slate-700 mb-1">期間 (迄)</label>
                      <input
                        type="date"
                        value={receiptData.periodEnd}
                        onChange={e => setReceiptData({ ...receiptData, periodEnd: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Payee Info */}
            {activeTab === 'real' && (
              <div className="space-y-6">
                <PayeeInfoForm />
              </div>
            )}

          </div>
        </ReceiptFormProvider>

        {/* Installment Results Table */}
        {activeTab === 'real' && installments.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mt-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <FileText className="w-5 h-5 text-indigo-500" />
              分期明細與下載
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">期數</th>
                    <th className="px-4 py-3">比例</th>
                    <th className="px-4 py-3 text-right">支領金額</th>
                    <th className="px-4 py-3 text-right">代扣所得稅</th>
                    <th className="px-4 py-3 text-right">二代健保</th>
                    <th className="px-4 py-3 text-right">支領淨額</th>
                    <th className="px-4 py-3 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {calculatedData.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-900">第 {row.index} 期</td>
                      <td className="px-4 py-3 text-slate-600">{row.ratio}%</td>
                      <td className="px-4 py-3 text-right font-mono">{formatCurrency(row.amount)}</td>
                      <td className="px-4 py-3 text-right font-mono text-rose-600">{row.tax > 0 ? `-${formatCurrency(row.tax)}` : '0'}</td>
                      <td className="px-4 py-3 text-right font-mono text-rose-600">{row.nhi > 0 ? `-${formatCurrency(row.nhi)}` : '0'}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-indigo-600">{formatCurrency(row.net)}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => {
                            setPreviewRowId(row.id);
                            setShowPreview(true);
                          }}
                          disabled={isGenerating !== false}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-md text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          {isGenerating === row.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                          預覽 / 下載
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 font-semibold text-slate-900">
                  <tr>
                    <td className="px-4 py-3" colSpan={2}>總計 ({totalRatio}%)</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCurrency(totals.amount)}</td>
                    <td className="px-4 py-3 text-right font-mono text-rose-600">{totals.tax > 0 ? `-${formatCurrency(totals.tax)}` : '0'}</td>
                    <td className="px-4 py-3 text-right font-mono text-rose-600">{totals.nhi > 0 ? `-${formatCurrency(totals.nhi)}` : '0'}</td>
                    <td className="px-4 py-3 text-right font-mono text-indigo-700">{formatCurrency(totals.net)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>
      
      {/* Hidden template for PDF generation */}
      <div className="absolute -left-[9999px] -top-[9999px]">
        <ReceiptTemplate
          id="receipt-template-hidden"
          receiptData={receiptData}
          currentPrintRow={currentPrintRow}
          calculatedData={calculatedData}
          previewRowId={previewRowId}
          showPreview={false}
          installments={installments}
        />
      </div>

      {/* Preview Modal */}
      {showPreview && activeTab === 'real' && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full my-8 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
              <h3 className="text-lg font-semibold text-slate-900">預覽與下載勞報單</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const row = calculatedData.find(r => r.id === previewRowId) || calculatedData[0];
                    if (row) handleDownloadPDF(row);
                  }}
                  disabled={isGenerating !== false}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
                >
                  {isGenerating !== false ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  下載 PDF
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto bg-slate-100 flex-1 flex justify-center">
              <div className="shadow-xl border border-slate-200 bg-white">
                <ReceiptTemplate
                  receiptData={receiptData}
                  currentPrintRow={currentPrintRow}
                  calculatedData={calculatedData}
                  previewRowId={previewRowId}
                  showPreview={true}
                  installments={installments}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Import Confirmation Modal */}
      {showImportConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">確認帶入試算資料</h3>
            <p className="text-slate-600 text-sm mb-6">
              確定要從試算帶入金額與分期設定嗎？這將會覆蓋目前的設定。
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowImportConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setRealReceiptData(prev => ({
                    ...prev,
                    amount: trialReceiptData.amount,
                    incomeType: trialReceiptData.incomeType,
                    nationality: trialReceiptData.nationality,
                    hasLaborInsurance: trialReceiptData.hasLaborInsurance
                  }));
                  setRealInstallments(trialInstallments.map(inst => ({ ...inst, id: crypto.randomUUID() })));
                  setShowImportConfirm(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                確定帶入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">確認清除所有資料</h3>
            <p className="text-slate-600 text-sm mb-6">
              這將清空試算與真實資料、分期設定、已上傳圖片與預覽狀態，且無法復原。
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleClearAllData}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
              >
                確定清除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Disclaimer */}
      <footer className="mt-12 text-center text-xs text-slate-400 max-w-3xl mx-auto border-t border-slate-200 pt-6 pb-8">
        <p className="mb-2">
          本網站提供之計算與表單格式僅供參考，一切扣繳規定與稅率請依照中華民國財政部及衛生福利部中央健康保險署之最新公告為準。
        </p>
        <p>
          本網站不保證計算結果之完全正確性，使用者應自行核對各項金額與資料。網站開發者對任何因使用本服務而產生之直接或間接損失，概不負任何法律責任。
        </p>
      </footer>
    </div>
  );
}
