import React, { useState, useEffect, useContext } from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Typography, Button, IconButton, Menu, MenuItem, makeStyles, TableContainer } from '@material-ui/core';
import { ArrowUpward, ArrowDownward, CloudDownload as CloudDownloadIcon } from '@material-ui/icons';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import {abbreviateNumber} from "../../../components/helpers/number-helpers"
import InvoyageTooltip from '../../../components/textract/bill/InvoyageTooltip';
import WidgetContext from '../../../contexts/WidgetContext';
import UserContext from '../../../contexts/UserContext';
import NightModeToggle from '../../../components/NightModeToggle';
import { buildTheme } from '../../../themes/eptheme';
import CodeIcon from '@material-ui/icons/Code';
import ShareIcon from '@material-ui/icons/Share';

const useStyles = makeStyles(theme => ({
  tableCell: {
    padding: '2px !important',
    fontSize: '.75rem !important', // default fontSize
    '@media (max-width: 900px)': {
      fontSize: '.65rem !important'
    },
    '@media (max-width: 700px)': {
      fontSize: '.6rem !important'
    },
  },
  iconButton: {
    padding: '0px 5px', // default padding
    '@media (max-width: 900px)': {
      padding: '0px 2px', // smaller padding for smaller screens
      '& svg': {
        fontSize: '1.45rem', // smaller icon size for smaller screens
      },
    },
  },
}));

const ROW_COLORS = {
  light: {
    row1: '#f7f7f7',
    row2: '#ffffff',
    title: '#e5e5e5',
    highlight: '#FFEBD6',
    border: "rgba(224, 224, 224, 1)"
  },
  dark: {
    row1: '#171717',
    row2: '#333',
    title: '#2e2e2e',
    highlight: '#6C3A00',
    border: "#444"
    
  }
}

const YoyDataTable = ({ data, cost, loadingChart }) => {
  const classes = useStyles();
  const [sortParams, setSortParams] = useState({ column: 'year', direction: 'asc' });
  const [sortedData, setSortedData] = useState(data.datasets);
  const {windowWidth, setWindowWidth} = useContext(WidgetContext)
  const {activeTheme, setActiveTheme} = useContext(UserContext)
  const [rowColors, setRowColors] = useState(ROW_COLORS[activeTheme.palette.mode])
  
  const handleDarkModeToggle = (mode) => {

    localStorage.setItem('dark-mode', mode);

    setActiveTheme(buildTheme());
  };

  

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    // Clean up event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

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

  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = (e) => {
    if (e) e.stopPropagation()
    setAnchorEl(null);
  };

  return (
    <>
    <TableContainer style={{ overflowX: 'auto' }}>
      <Table border={1} style={{overflowX: 'auto'}}>
        <TableHead>
          <TableRow style={{ backgroundColor: ROW_COLORS[activeTheme.palette.title] }}>  {/* Distinct header row color */}
            <TableCell style={{ width: 100, borderRight: `1px solid ${rowColors.border}` }} className={`${classes.tableCell} sort-header yoy-cell`} key='year-header' onClick={() => handleSort('year')}>
              <div className="table-column-title-container">
                <span>Year&nbsp;</span>
                {sortParams.column === 'year' && (sortParams.direction === 'asc' ? <ArrowUpward fontSize="1em" /> : <ArrowDownward fontSize="1em" />)}
              </div>
            </TableCell>
            {data.labels.map((label, index) => (
              <TableCell className={`${classes.tableCell} sort-header yoy-cell`} style={{ borderRight: `1px solid ${rowColors.border}` }} key={index} onClick={() => handleSort(index)}>
                <div className="table-column-title-container">
                  <span>{windowWidth < 700 ? label.substring(0, 3) : label}&nbsp;</span>
                  {sortParams.column === index && (sortParams.direction === 'asc' ? <ArrowUpward fontSize="1em" /> : <ArrowDownward fontSize="1em" />)}
                  {index == 11 && 
                  <>
                    
                    <Menu
                      id="export-menu"
                      anchorEl={anchorEl}
                      keepMounted
                      open={Boolean(anchorEl)}
                      onClose={handleClose}
                    >
                      <MenuItem onClick={(e) => { e.stopPropagation(); exportData("xlsx"); handleClose(); }}>
                        Export to XLSX
                      </MenuItem>
                      <MenuItem onClick={(e) => { e.stopPropagation(); exportData("csv"); handleClose(); }}>
                        Export to CSV
                      </MenuItem>
                    </Menu>
                  </>
                }
                </div>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody style={{opacity: loadingChart ? 0 : 1}}>
          {sortedData.filter(row => !row.hidden).map((row, rowIndex) => (
            !row.hidden && <TableRow key={rowIndex} 
              style={{ backgroundColor: rowIndex % 2 === 0 ? rowColors.row1 : rowColors.row2 }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = rowColors.highlight}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? rowColors.row1 : rowColors.row2}>
              <TableCell className={`${classes.tableCell} yoy-cell`} key={`${row.cellIndex}-year`} borderRight={1}><Typography style={{ fontWeight: "bold", fontSize: 'inherit'}}>{row.label}</Typography></TableCell>
              {row.data.map((cell, cellIndex) => (
                <TableCell className={`${classes.tableCell} yoy-cell`} key={cellIndex} borderRight={cellIndex === row.data.length - 1 ? 0 : 1}>{cell && `
                  ${cell === 0 
                    ? "0" 
                    : windowWidth < 700 
                      ? `${cost ? "$" : ""}${abbreviateNumber(cell)}`
                      : cost 
                        ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(cell) 
                        : cell.toLocaleString()}`}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </TableContainer>
      <div className="widget-controls">
        <InvoyageTooltip title={`Toggle Dark Mode`} arrow>
          <NightModeToggle color='primary' activeTheme={activeTheme} handleDarkModeToggle={handleDarkModeToggle} />
        </InvoyageTooltip>
        <InvoyageTooltip title={`Embed Code`} arrow>
          <IconButton onClick={_ => alert("Embed is not implemented yet")}>
            <CodeIcon color='primary' />
          </IconButton>
        </InvoyageTooltip>
        <InvoyageTooltip title={`Export Data`} arrow>
          <IconButton onClick={handleClick}>
            <CloudDownloadIcon color='primary' />
          </IconButton>
        </InvoyageTooltip>
        <InvoyageTooltip title={`Share`} arrow>
          <IconButton onClick={_ => alert("Share is not implemented yet")}>
            <ShareIcon color='primary' />
          </IconButton>
        </InvoyageTooltip>
      </div>
    </>
  );
};

export default YoyDataTable;
