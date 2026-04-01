export const parseCSV = (content: string) => {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return { headers: [], data: [] };
  
  const headers = lines[0].split(',').map(h => h.trim());
  const data = lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj: any = {};
    headers.forEach((h, i) => {
      // Try to parse as number, if NaN keep as string
      const val = values[i];
      const num = Number(val);
      obj[h] = (val === '' || isNaN(num)) ? val : num;
    });
    return obj;
  });
  return { headers, data };
};
