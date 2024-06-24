import React, { useState, useEffect } from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Typography } from '@material-ui/core';
import { ArrowUpward, ArrowDownward } from '@material-ui/icons';

const YoyDataTable = ({ data, cost  }) => {
  const [sortParams, setSortParams] = useState({ column: 'year', direction: 'asc' });
  const [sortedData, setSortedData] = useState(data.datasets)

  const handleSort = (column) => {
    setSortParams(prevParams => ({
      column,
      direction: prevParams.column === column ? (prevParams.direction === 'asc' ? 'desc' : 'asc') : 'asc'
    }));
  };

  const sortData = (a, b) => {
    const asort = sortParams.column == 'year' ? a.year : a.data[sortParams.column]
    const bsort = sortParams.column == 'year' ? b.year : b.data[sortParams.column]
    return sortParams.direction === 'asc' ? asort - bsort : bsort - asort;
  };

  useEffect(_ => {
    
    setSortedData(data.datasets.slice().sort(sortData));
  }, [sortParams])

  useEffect(_ => {
    if (sortParams.column != "year" || sortParams.direction != 'asc') {
      setSortParams({ column: 'year', direction: 'asc' })
    } else {
      setSortedData(data.datasets.slice().sort(sortData));
    }
  }, [data])

  return (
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
              <TableCell className='yoy-cell' key={cellIndex} borderRight={cellIndex === row.data.length - 1 ? 0 : 1}>{cell && cost && "$" }{cell && cell.toLocaleString()}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default YoyDataTable;
