export interface ParsedData {
  headers: string[];
  data: any[];
}

export const parseFile = async (file: File): Promise<ParsedData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const XLSX = await import('xlsx');
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON array of arrays (header: 1)
        const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (!jsonData || jsonData.length < 2) {
           resolve({ headers: [], data: [] });
           return;
        }

        // First row is headers
        const headers = jsonData[0] as string[];
        
        // Remaining rows are data
        const rows = jsonData.slice(1);

        const structuredData = rows.map(row => {
          const obj: any = {};
          headers.forEach((h, i) => {
            // Assign value, handle undefined/null
            obj[h] = row[i] !== undefined ? row[i] : null;
          });
          return obj;
        });

        resolve({ headers, data: structuredData });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);

    // Read as binary string for compatibility with 'binary' type in XLSX.read
    reader.readAsBinaryString(file);
  });
};
