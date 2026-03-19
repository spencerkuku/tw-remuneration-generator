import React from 'react';
import { formatCurrency } from '../utils/formatters';

interface ReceiptTemplateProps {
  id?: string;
  receiptData: any;
  currentPrintRow: any;
  calculatedData: any[];
  previewRowId: string | null;
  showPreview: boolean;
  installments: any[];
}

export const ReceiptTemplate: React.FC<ReceiptTemplateProps> = ({
  id = 'receipt-template',
  receiptData,
  currentPrintRow,
  calculatedData,
  previewRowId,
  showPreview,
  installments
}) => {
  const printData = currentPrintRow || calculatedData.find(r => r.id === previewRowId) || calculatedData[0] || { amount: 0, tax: 0, nhi: 0, net: 0, index: 1 };
  
  return (
    <div id={id} style={{ backgroundColor: '#ffffff', color: '#000000', width: '210mm', minHeight: '297mm', padding: '15mm', boxSizing: 'border-box', fontFamily: 'sans-serif', fontSize: '12px' }} className={showPreview ? "mx-auto" : ""}>
      <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>{receiptData.payerName || '＿＿＿＿＿＿＿'}公司 勞務報酬單</h1>
      
      <div style={{ textAlign: 'right', marginBottom: '10px' }}>
        填表日期： {(() => {
          const d = new Date();
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          return `${year} / ${month} / ${day}`;
        })()}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '15px' }}>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', width: '120px', fontWeight: 'bold' }} rowSpan={2}>所得人資料</td>
            <td style={{ border: '1px solid #000', padding: '8px' }} colSpan={3}>
              <div style={{ display: 'flex', gap: '15px' }}>
                <label><input type="checkbox" checked={receiptData.nationality === 'domestic'} readOnly /> 本國籍</label>
                <label><input type="checkbox" checked={receiptData.nationality === 'foreign_over_183'} readOnly /> 外國籍在台滿 183 天</label>
                <label><input type="checkbox" checked={receiptData.nationality === 'foreign_under_183'} readOnly /> 外國籍在台未滿 183 天</label>
              </div>
            </td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px' }}>
              姓名：{receiptData.payeeName}<br/>
              身分證字號：{receiptData.payeeId}<br/>
              <span style={{ fontSize: '10px' }}>(居留證/護照號碼)</span>
            </td>
            <td style={{ border: '1px solid #000', padding: '8px' }} colSpan={2}>
              戶籍地址：{receiptData.payeeAddress}<br/>
              連絡電話：{receiptData.payeePhone}
            </td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', fontWeight: 'bold' }}>勞務內容：</td>
            <td style={{ border: '1px solid #000', padding: '8px' }} colSpan={3}>{receiptData.description} {installments.length > 1 ? `(第 ${printData.index} 期)` : ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', fontWeight: 'bold' }}>期間：</td>
            <td style={{ border: '1px solid #000', padding: '8px' }} colSpan={3}>自 {receiptData.periodStart.replace(/-/g, ' / ')} 至 {receiptData.periodEnd.replace(/-/g, ' / ')}</td>
          </tr>
          
          {/* Income Types Section */}
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', fontWeight: 'bold', textAlign: 'center' }} colSpan={2}>
              所得類別<br/>(本國籍、在台滿 183 天)
            </td>
            <td style={{ border: '1px solid #000', padding: '8px', fontWeight: 'bold', textAlign: 'center' }} colSpan={2}>
              所得類別<br/>(在台未滿 183 天)
            </td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', verticalAlign: 'top' }} colSpan={2}>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '50' && receiptData.nationality !== 'foreign_under_183'} readOnly /> 50 薪資所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  兼職人員薪資。<br/>
                  全數計入所得，但可扣除薪資特別扣除額。<br/>
                  達 90,501 元，須代扣所得稅 5%。<br/>
                  金額達基本工資，須負擔 2.11%補充保費。<br/>
                  提供職業工會的健保加保證明，不須扣 2.11%補充保費。
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '9A' && receiptData.nationality !== 'foreign_under_183'} readOnly /> 9A 執行業務所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  以專業能力取得之酬勞。包含律師、工程師、節目製作人等。<br/>
                  無免稅額，扣除所屬類別費用率後計入個人所得。<br/>
                  達 20,010 元，需代扣所得稅 10%。<br/>
                  達 20,000 元，需扣繳 2.11%補充保費。<br/>
                  提供職業工會的健保加保證明，不須扣 2.11%補充保費。
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '9B' && receiptData.nationality !== 'foreign_under_183'} readOnly /> 9B 稿費</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  包含顧問費、演講費、出席費、稿費。<br/>
                  可先扣 18 萬免稅額，再扣除 30%費用後計入個人所得。<br/>
                  達 20,010 元，需代扣所得稅 10%。<br/>
                  達 20,000 元，需扣繳 2.11%補充保費。<br/>
                  提供職業工會的健保加保證明，不須扣 2.11%補充保費。
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '92' && receiptData.nationality !== 'foreign_under_183'} readOnly /> 92 其他所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  不須扣繳、不須 2.11%補充保費。
                </div>
              </div>
            </td>
            <td style={{ border: '1px solid #000', padding: '8px', verticalAlign: 'top' }} colSpan={2}>
              <div style={{ marginBottom: '10px', fontSize: '10px', color: 'red' }}>注意事項：須於 10 日內申報。</div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '50' && receiptData.nationality === 'foreign_under_183'} readOnly /> 50 薪資所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  薪資 44,250 元以下扣繳 6%、逾 44,250 元扣繳 18%。
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '9A' && receiptData.nationality === 'foreign_under_183'} readOnly /> 9A 執行業務所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  均須扣繳 20%。
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '9B' && receiptData.nationality === 'foreign_under_183'} readOnly /> 9B 稿費</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  領款金額不超過 5,000 元不須扣繳，逾 5,000 元須扣繳 20%。
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 'bold' }}><input type="checkbox" checked={receiptData.incomeType === '92' && receiptData.nationality === 'foreign_under_183'} readOnly /> 92 其他所得</label>
                <div style={{ fontSize: '10px', marginLeft: '20px' }}>
                  均須扣繳 20%。
                </div>
              </div>
            </td>
          </tr>

          {/* Amounts Section */}
          <tr>
            <td style={{ border: '1px solid #000', padding: '15px 8px', verticalAlign: 'top' }} colSpan={2}>
              <div style={{ fontWeight: 'bold', marginBottom: '30px' }}>領款人：</div>
              <div style={{ textAlign: 'center', color: '#666', fontSize: '10px' }}>(簽名或蓋章)</div>
            </td>
            <td style={{ border: '1px solid #000', padding: '8px', verticalAlign: 'top' }} colSpan={2}>
              <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>領款金額</div>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '5px', lineHeight: '1.8' }}>
                <div>支領金額：</div><div style={{ textAlign: 'right' }}>新台幣 {formatCurrency(printData.amount)} 元</div>
                <div>代扣所得稅：</div><div style={{ textAlign: 'right' }}>新台幣 {formatCurrency(printData.tax)} 元</div>
                <div>二代健保：</div><div style={{ textAlign: 'right' }}>新台幣 {formatCurrency(printData.nhi)} 元</div>
                <div style={{ fontWeight: 'bold' }}>支領淨額：</div><div style={{ textAlign: 'right', fontWeight: 'bold' }}>新台幣 {formatCurrency(printData.net)} 元</div>
              </div>
            </td>
          </tr>

          {/* Bank Info */}
          <tr>
            <td style={{ border: '1px solid #000', padding: '8px', verticalAlign: 'top' }} colSpan={2}>
              <div style={{ fontWeight: 'bold', marginBottom: '30px' }}>會計/經辦人：</div>
            </td>
            <td style={{ border: '1px solid #000', padding: '8px', lineHeight: '1.8' }} colSpan={2}>
              <div>銀行名稱：{receiptData.bankName}</div>
              <div>銀行分行：{receiptData.bankBranch}</div>
              <div>所得人帳號：{receiptData.accountNumber}</div>
              <div>所得人戶名：{receiptData.accountName}</div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                付款方式：
                <label><input type="checkbox" checked={receiptData.paymentMethod === '現金'} readOnly /> 現金</label>
                <label><input type="checkbox" checked={receiptData.paymentMethod === '匯款'} readOnly /> 匯款</label>
                <label><input type="checkbox" checked={receiptData.paymentMethod === '支票'} readOnly /> 支票</label>
                <label><input type="checkbox" checked={receiptData.paymentMethod === '禮券'} readOnly /> 禮券</label>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ID Card Images */}
      <div style={{ border: '2px solid #000', padding: '10px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>身分證(居留證/護照)影本黏貼處</div>
        <div style={{ display: 'flex', gap: '20px', height: '200px' }}>
          <div style={{ flex: 1, border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            {receiptData.idFrontImage ? (
              <img src={receiptData.idFrontImage} alt="ID Front" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ color: '#999' }}>正面</span>
            )}
          </div>
          <div style={{ flex: 1, border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            {receiptData.idBackImage ? (
              <img src={receiptData.idBackImage} alt="ID Back" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ color: '#999' }}>反面</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
