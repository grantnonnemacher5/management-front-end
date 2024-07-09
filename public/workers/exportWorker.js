
self.onmessage = function(e) {
  try {
    
    const { flatData, format, baseUrl } = e.data;

    self.importScripts(`${baseUrl}/workers/lib/xlsx.js`)
    let fileType, fileExtension, dataBlob;
    if (format === 'xlsx') {
      fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      const ws = XLSX.utils.json_to_sheet(flatData);
      const wb = { Sheets: { 'data': ws }, SheetNames: ['data'] };
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      dataBlob = new Blob([excelBuffer], {type: fileType});
    } else if (format === 'csv') {
      fileType = 'text/csv;charset=utf-8;';
      const csvData = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(flatData));
      dataBlob = new Blob([csvData], {type: fileType});
    }
    postMessage({ blob: dataBlob });
  } catch(e) { console.log(e)}
};