import React, { useState, useEffect } from 'react';
import axiosAuth from '../../utils/axiosWithAuth';
import { 
  Select, MenuItem, Table, TableBody, TableCell, TableHead, TableRow, Paper, TablePagination, TableSortLabel, TextField 
} from '@material-ui/core';
import { BILL_STATUS_OPTIONS
 } from '../helpers/constants';
import InvoyageStatus from './bill/InvoyageStatus';
function PaginatedTable() {
  const [bills, setBills] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [sort, setSort] = useState({ field: 'id', direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [utilities, setUtilities] = useState([])
  const [filters, setFilters] = useState({
    status: "ALL",
    page: 0,
    rowsPerPage: 25,
    sort: 'id',
    order: 'desc',
    query: "text to query",
    utility_company_id: "all"
  })

  useEffect(() => {
    // const fetchURL = `https://jsonplaceholder.typicode.com/users?_start=${page * rowsPerPage}&_limit=${rowsPerPage}&_sort=${sort.field}&_order=${sort.direction}&q=${searchTerm}`;
    axiosAuth().post(`/admin/textract_bills/search`, filters)
      .then(response => {
        console.log(response)
        const {textractBills, totalCount} = response.data
        setBills(textractBills);
        setTotalCount(totalCount);
      })
      .catch(error => {
        console.error('Error fetching users:', error);
      });
  }, [filters]);

  useEffect(_ => {
    axiosAuth().get("/admin/textract_bills/mappings/utilities")
      .then(r => setUtilities(r.data.utilities))
      .catch(err => console.log(err.response))
  },[])

  const handleSortChange = (field) => {
    console.log("Hi from handleSortPage")
    console.log(filters.order)
    const isAsc = filters.sort === field && filters.order === 'asc';
    console.log("isAsc", isAsc)
    const sortParams = { sort: field, order: isAsc ? 'desc' : 'asc' }
    console.log(sortParams)
    setFilters({...filters, ...sortParams});
  };

  const handleChangePage = (event, newPage) => {
    console.log("Hi from handleChangePage")

    setFilters({...filters, page: newPage})
  };
  
  const handleChangeRowsPerPage = (event) => {
    console.log("Hi from handleChangeRowsPerPage")
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleFilterChange = e => {
    console.log(e.target.name, e.target.value)
    setFilters({...filters, [e.target.name]: e.target.value})
  }

  return (
    <Paper>
      <div className="index-filters" style={{display: "flex", justifyContent: "flex-end"}}>
        <Select
          value={filters.status}
          onChange={handleFilterChange}
          style={{marginLeft: 10, width: 150}}
          name="status"
          >
          {Object.entries(BILL_STATUS_OPTIONS).map(pair => 
            <MenuItem key={pair[0]} value={pair[0]}>{pair[1]}</MenuItem>
          )}

        </Select>
        <Select
          value={filters.utility_company_id}
          onChange={handleFilterChange}
          name="utility_company_id"
          style={{marginLeft: 10, width: 150}}
        >
          <MenuItem key={"all"} value={"all"}>All Companies</MenuItem>
          <MenuItem key={"unmapped"} value={"unmapped"}>Unmapped</MenuItem>
          {utilities.map(uc => 
            <MenuItem key={uc.id} value={uc.id}>{uc.name}</MenuItem>
          )}

        </Select>
        <TextField
          label="Search"
          variant="outlined"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ margin: '16px' }}
        />
      </div>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 'id'}
                direction={filters.order}
                onClick={() => handleSortChange('id')}
              >
                ID
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 's3_key'}
                direction={filters.order}
                onClick={() => handleSortChange('s3_key')}
              >
                File
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 'acct_num'}
                direction={filters.order}
                onClick={() => handleSortChange('acct_num')}
              >
                Account Number
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 'meter_num'}
                direction={filters.order}
                onClick={() => handleSortChange('meter_num')}
              >
                Meter Number
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 'invoice_date'}
                direction={filters.order}
                onClick={() => handleSortChange('invoice_date')}
              >
                Invoice Date
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={filters.sort === 'status'}
                direction={filters.order}
                onClick={() => handleSortChange('status')}
              >
                Status
              </TableSortLabel>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bills.map(bill => (
            <TableRow key={bill.id}>
              <TableCell>{bill.id}</TableCell>
              <TableCell>{bill.s3_key}</TableCell>
              <TableCell>{bill.acct_num}</TableCell>
              <TableCell>{bill.meter_num}</TableCell>
              <TableCell>{bill.invoice_date}</TableCell>
              <TableCell>
                <InvoyageStatus status={bill.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={totalCount}
        rowsPerPage={filters.rowsPerPage}
        page={filters.page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
}

export default PaginatedTable;
