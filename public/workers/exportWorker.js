
self.onmessage = function(e) {
  try {
    
    let { flatData, format, baseUrl, widgetOptions } = e.data;

    console.log('flatData', flatData)

    if (widgetOptions && !widgetOptions.includeCosts) {
      flatData = flatData.filter(d => !/cost/i.test(d.title) )
    }
    if (widgetOptions && !widgetOptions.includeUsage) {
      flatData = flatData.filter(d => !/usage/i.test(d.title) )
    }

    self.importScripts(`${baseUrl}/workers/lib/xlsx.js`)
    let fileType, dataBlob;
    if (format === 'xlsx') {
      fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      const wb = XLSX.utils.book_new();
      flatData.forEach((data, index) => {
        const ws = XLSX.utils.json_to_sheet(data.json);
        XLSX.utils.book_append_sheet(wb, ws, `${data.title}`);
      });
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      dataBlob = new Blob([excelBuffer], {type: fileType});
    } else if (format === 'csv') {
      fileType = 'text/csv;charset=utf-8;';
      let csvContent = '';
      flatData.forEach((data, index) => {
        const sheetName = `${data.title}`;
        const csvData = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(data.json));
        csvContent += sheetName + '\n\n' + csvData + '\n';
      });
      dataBlob = new Blob([csvContent], {type: fileType});
    }
    postMessage({ blob: dataBlob });
  } catch(e) { console.log(e)}
};