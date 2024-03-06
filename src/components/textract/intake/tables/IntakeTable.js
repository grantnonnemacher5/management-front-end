import { DataGrid, GridToolbar  } from '@material-ui/data-grid';
import { Link, Typography } from '@material-ui/core';
import {useEffect, useState, useContext} from 'react';
import IntakeCard from '../IntakeCard';
import axiosAuth from '../../../../utils/axiosWithAuth';
import IntakeContext from '../../../../contexts/IntakeContext';

export default function IntakeTable({sources}) {
  const {accounts, setAccounts, removeAccount, selectedIntakeAccount, setSelectedIntakeAccount} = useContext(IntakeContext)
  const [loadingIntake, setLoadingIntake] = useState(true)
  const [sortModel, setSortModel] = useState([]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const updateRows = (newSortModel, newFilterModel) => {
  console.log(newSortModel, newFilterModel)
    // You could fetch new rows based on sort and filter models here
    // For this example, it's just a placeholder function
    // setRows(updatedRows);
  };
  const handleSortModelChange = (newModel) => {
    if (JSON.stringify(filterModel) != JSON.stringify(newModel.sortModel)) {
      setSortModel(newModel.sortModel);
      updateRows(newModel, filterModel);
    }
  };
  const handleFilterModelChange = (newModel) => {
    if (JSON.stringify(filterModel) != JSON.stringify(newModel.filterModel)) {

      console.log(newModel)
      setFilterModel(newModel.filterModel);
      updateRows(sortModel, newModel);
    }
  };


  useEffect(_ => {
    setAccounts([])
    setLoadingIntake(true)
    axiosAuth().post('/admin/scraped_bill_queue/', {sources})
    .then(r => {
    
      setAccounts(r.data.results)
      setLoadingIntake(false)
    })
    .catch(e => console.log(e))
  },[])

  useEffect(_ => console.log(accounts), [accounts])

  const getEntry = params => {
    const {api} = params;
    const fields = api
    .getAllColumns()
    .map((c) => c.field)
    .filter((c) => c !== "__check__" && !!c);
    const thisRow = {};
    
    fields.forEach((f) => {
        thisRow[f] = params.getValue(f);
    });

    return thisRow
}

const INITIAL_COLUMNS = [
  { field: 'id', headerName: 'DataGrid uuid', width: 100, hide: true },
  {
      field: "Days Past Estimate",
      headerName: `Days Past Estimate`,
      headerAlign: "center",
      align: "center",
      width: 200,
  },
  {
      field: 'acct_num',
      headerName: 'Account Number', 
      width: 150,
      renderCell: (params) => {
          
          const row = getEntry(params)
          
          return  <div>
                      <Link target="_blank"
                          rel="noopener noreferrer"
                          href={`${process.env.REACT_APP_EP_BASE_URL}/admin/utility_accounts/${row.utility_account_id}/edit`}
                          className="grid-link">
                              {row.acct_num}
                      </Link>              
                  </div>
          }
  },
  {
      field: 'meter_nums',
      headerName: 'Meters', 
      width: 250,

  },
  {
      field: 'Utility',
      headerName: 'Utility', 
      width: 250,
      renderCell: (params) => {
          
        const row = getEntry(params)
        
        return  <div>
                    <Link target="_blank"
                        rel="noopener noreferrer"
                        href={`${process.env.REACT_APP_EP_BASE_URL}/admin/utility_companies/${row.utility_company_id}/edit`}
                        className="grid-link">
                            {row.Utility}
                    </Link>              
                </div>
        }

  },
  { 
    field: 'online_access_url', 
    headerName: 'Website', 
    width: 400,
    renderCell: (params) => {
          
      const row = getEntry(params)
      
      return  <div>
                  <Link target="_blank"
                      rel="noopener noreferrer"
                      href={row.online_access_url}
                      className="grid-link">
                          {row.online_access_url}
                  </Link>              
              </div>
      }
  },
  { 
    field: 'online_access_username', 
    headerName: 'Username', 
    width: 200,
  },
]

  const getRowClassName = params => `super-app-theme--${params.getValue(params.id, 'property_name')}`
    



  const [selectionModel, setSelectionModel] = useState([]);
  const handleSelectionChange = newSelection => {
    const dataGridId = newSelection.selectionModel[0]
    const foundAccount = accounts.find(r => r.id == dataGridId)
    setSelectedIntakeAccount(foundAccount)
  }
  const getSortedRows = () => {
    if (!sortModel.length) return accounts;

    const sortedAccounts = [...accounts].sort((a, b) => {
      for (let { field, sort } of sortModel) {
        if (a[field] < b[field]) return sort === 'asc' ? -1 : 1;
        if (a[field] > b[field]) return sort === 'asc' ? 1 : -1;
      }
      return 0;
    });
    console.log("sorted accounts", sortedAccounts)
    return sortedAccounts
  };
  const selectNextRow = () => {
    if (accounts.length === 0) return; // Guard against no accounts
    const sortedRows = getSortedRows();
    console.log(selectionModel[0])
    console.log(sortedRows[0].id)
    const currentSelectedIndex = sortedRows.findIndex(row => row.id == selectionModel[0]);
    console.log("Current index", currentSelectedIndex)
    const nextRowIndex = currentSelectedIndex + 1 < sortedRows.length ? currentSelectedIndex + 1 : 0;
    const nextRowId = sortedRows[nextRowIndex].id;

    setSelectionModel([nextRowId]);
  };
  return (
    <div className="intake-table">
      {!!accounts.length 
      ? <> 
          <IntakeCard selectNextRow={selectNextRow} removeAccount={removeAccount} account={selectedIntakeAccount} setAccount={setSelectedIntakeAccount} />
          <DataGrid
            rows={accounts}
            columns={INITIAL_COLUMNS}
            pageSize={20}
            rowsPerPageOptions={[20,50,100]}
            getRowClassName={getRowClassName}
            disableColumnMenu
            autoHeight
            selectionModel={selectionModel}
            onSelectionModelChange={(newSelection) => {
              handleSelectionChange(newSelection)
              setSelectionModel(newSelection.selectionModel);
            }}
            sortModel={sortModel}
            onSortModelChange={handleSortModelChange}
            filterModel={filterModel}
            onFilterModelChange={handleFilterModelChange}
            components={{
              Toolbar: GridToolbar,
            }}
          />
        </>
      : loadingIntake 
        ? <Typography variant="h1">Loading...</Typography>
        : <Typography style={{marginTop: 30}} variant="h1">All caught up! 🎉</Typography>
        
      }

    </div>
  )
}







