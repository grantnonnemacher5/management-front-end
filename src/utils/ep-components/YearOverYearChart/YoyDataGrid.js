import React, { useState, useEffect } from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Typography, Button } from '@material-ui/core';
import { ArrowUpward, ArrowDownward } from '@material-ui/icons';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';

const YoyDataTable = ({ data, cost }) => {
  const [sortParams, setSortParams] = useState({ column: 'year', direction: 'asc' });
  const [sortedData, setSortedData] = useState(data.datasets);

  const handleSort = (column) => {
    setSortParams(prevParams => ({
      column,
      direction: prevParams.column === column ? (prevParams.direction === 'asc' ? 'desc' : 'asc') : 'asc'
    }));
  };

  const sortData = (a, b) => {
    const asort = sortParams.column == 'year' ? a.year : a.data[sortParams.column];
    const bsort = sortParams.column == 'year' ? b.year : b.data[sortParams.column];
    return sortParams.direction === 'asc' ? asort - bsort : bsort - asort;
  };

  useEffect(() => {
    setSortedData(data.datasets.slice().sort(sortData));
  }, [sortParams]);

  useEffect(() => {
    if (sortParams.column != "year" || sortParams.direction != 'asc') {
      setSortParams({ column: 'year', direction: 'asc' });
    } else {
      setSortedData(data.datasets.slice().sort(sortData));
    }
  }, [data]);

  const flattenDatasets = _ => {
    console.log(data.datasets)
    const months = data.labels
    return data.datasets.map(ds => ({
      Year: ds.label,
      "Measurement Unit": ds.measurementUnit,
      ...data.labels.reduce( (acc,label, idx) => {
        acc[label] = ds.data[idx]
        return acc
      }, {}),

    }), [])
  }

  const exportData = (format) => {
    const flatData = flattenDatasets();
    const fileName = 'exported_data';
    let fileType, fileExtension, dataBlob;

    if (format === 'xlsx') {
      fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      fileExtension = '.xlsx';
      const ws = XLSX.utils.json_to_sheet(flatData);
      const wb = { Sheets: { 'data': ws }, SheetNames: ['data'] };
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      dataBlob = new Blob([excelBuffer], {type: fileType});
    } else if (format === 'csv') {
      fileType = 'text/csv;charset=utf-8;';
      fileExtension = '.csv';
      const csvData = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(flatData));
      dataBlob = new Blob([csvData], {type: fileType});
      console.log('saving file...');
    }

    FileSaver.saveAs(dataBlob, fileName + fileExtension);
  };

  const exportToXLSX = () => exportData('xlsx');
  const exportToCSV = () => exportData('csv');

  return (
    <>
      <Button onClick={_ => exportData("xlsx")} variant="contained" color="primary" style={{ marginBottom: '10px', marginRight: '10px' }}>
        Export to XLSX
      </Button>
      <Button onClick={_ => exportData("csv")} variant="contained" color="secondary" style={{ marginBottom: '10px' }}>
        Export to CSV
      </Button>
      <Table border={1}>
        <TableHead>
          <TableRow>
            <TableCell style={{ width: 100, borderRight: '1px solid rgba(224, 224, 224, 1)' }} className='sort-header yoy-cell' key='year-header' onClick={() => handleSort('year')}>
              <div className="table-column-title-container">
                <span>Year&nbsp;</span>
                {sortParams.column === 'year' && (sortParams.direction === 'asc' ? <ArrowUpward fontSize="1em" /> : <ArrowDownward fontSize="1em" />)}
              </div>
            </TableCell>
            {data.labels.map((label, index) => (
              <TableCell className='sort-header yoy-cell' borderRight={index === data.labels.length - 1 ? 0 : 1} key={index} onClick={() => handleSort(index)}>
                <div className="table-column-title-container">
                  <span>{label}&nbsp;</span>
                  {sortParams.column === index && (sortParams.direction === 'asc' ? <ArrowUpward fontSize="1em" /> : <ArrowDownward fontSize="1em" />)}
                </div>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedData.map((row, rowIndex) => (
            !row.hidden && <TableRow key={rowIndex}>
              <TableCell className='yoy-cell' key={`${row.cellIndex}-year`} borderRight={1}><Typography variant='subtitle2'>{row.label}</Typography></TableCell>
              {row.data.map((cell, cellIndex) => (
                <TableCell className='yoy-cell' key={cellIndex} borderRight={cellIndex === row.data.length - 1 ? 0 : 1}>{cell && `${cost ? "$" : ""}${cell === 0 ? "0" : cell.toLocaleString()}`}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

export default YoyDataTable;
