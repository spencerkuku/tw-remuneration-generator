/**
 * 驗證台灣身分證字號或居留證號
 * @param id 身分證字號或居留證號字串
 * @returns boolean 是否有效
 */
export const validateTaiwanId = (id: string): boolean => {
  if (!id) return false;
  
  const idRegex = /^[A-Z][1289]\d{8}$/;
  const arcRegex = /^[A-Z][A-D]\d{8}$/; // 舊版居留證
  const newArcRegex = /^[A-Z][89]\d{8}$/; // 新版居留證

  id = id.toUpperCase();
  
  if (!idRegex.test(id) && !arcRegex.test(id) && !newArcRegex.test(id)) {
    return false;
  }

  const cityCodeMap: { [key: string]: number } = {
    A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, J: 18, K: 19,
    L: 20, M: 21, N: 22, P: 23, Q: 24, R: 25, S: 26, T: 27, U: 28, V: 29,
    X: 30, Y: 31, W: 32, Z: 33, I: 34, O: 35
  };

  const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];
  
  // 處理舊版居留證第二碼為英文字母的情況
  let idArray = id.split('');
  if (arcRegex.test(id)) {
    const secondChar = idArray[1];
    const secondNum = cityCodeMap[secondChar] % 10;
    idArray[1] = secondNum.toString();
  }

  const firstChar = idArray[0];
  const firstNum = cityCodeMap[firstChar];
  
  const numArr = [
    Math.floor(firstNum / 10),
    firstNum % 10,
    ...idArray.slice(1).map(n => parseInt(n, 10))
  ];

  const sum = numArr.reduce((acc, val, idx) => acc + val * weights[idx], 0);
  
  return sum % 10 === 0;
};
