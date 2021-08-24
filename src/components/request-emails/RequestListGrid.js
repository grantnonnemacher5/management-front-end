
import { DataGrid } from '@material-ui/data-grid';

const columns = [
    { field: 'property_name', headerName: 'Property', width: 200 },
    {
      field: 'utility_company_name',
      headerName: 'Utility Company',
      width: 150,
    },
    {
      field: 'acct_num',
      headerName: 'Account Number',
      width: 150,
    },
    {
      field: 'last_received_date',
      headerName: 'Last Received',
      type: 'number',
      width: 110,
    },
    {
      field: 'last_sent_date',
      headerName: 'Last Sent',
      width: 160
    },
    {
        field: "actions",
        headerName: "Actions",
        
    }
  ];
  
export default function RequestListGrid({requests}) {
    return (
        <div style={{ height: "300vh", width: '100%' }}>
            <DataGrid
                rows={requests}
                columns={columns}
                pageSize={50}
                rowsPerPageOptions={[20,50,100]}
                />
        </div>
    )
}