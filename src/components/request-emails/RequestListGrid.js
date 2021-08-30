import React, {useContext} from "react"
import { DataGrid, GridToolbar  } from '@material-ui/data-grid';
import {Button, TextField} from "@material-ui/core"
import LaunchIcon from '@material-ui/icons/Launch';
import SendIcon from '@material-ui/icons/Send';
import MarkunreadMailboxIcon from '@material-ui/icons/MarkunreadMailbox';
import CustomToolbar from "./CustomToolbar";
import RequestListContext from "../../contexts/RequestListContext"

const styles= {
    follow_up_input: {
        width: "77px",
        overflow: "hidden",
        whiteSpace: "nowrap",
        direction: "rtl",
        textAlign: "right",
        marginLeft: '123px'
    },
    delete_icon: {
        marginLeft: 5,
        cursor: "pointer"
    }
}

export default function RequestListGrid({requests}) {
    const {setSelectedRequest, previewEmail, generateMailToLink, markAsSent, markAsReceived, setFollowUpDate, handleDateRemoval} = useContext(RequestListContext)
    const handleSelectionChange = newSelection => {
        console.log(newSelection)
        const dataGridId = newSelection.selectionModel[0]
        console.log(dataGridId)
        const foundRequest = requests.find(r => r.id == dataGridId)
        setSelectedRequest(foundRequest)
    }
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

    const getRowClassName = params => `super-app-theme--${params.getValue(params.id, 'property_name')}`
  

    const columns = [
        { field: 'id', headerName: 'DataGrid uuid', width: 100, hide: true },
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
            field: "c1_name",
            headerName: "C1 Name",
            hide: true,
            width: 100
        },
        {
            field: "c2_name",
            headerName: "C2 Name",
            hide: true,
            width: 100
        },
        {
            field: "utility_account_meter_id",
            headerName: "UAM id",
            hide: true,
            width: 100
        },
        {
            field: "billing_status",
            headerName: "Billing Status",
            hide: true,
            width: 100
        },
        {
            field: "delivery_name",
            headerName: "Delivery Name",
            hide: true,
            width: 300
        },
        {
            field: "delivery_email",
            headerName: "Delivery Email",
            hide: true,
            width: 300
        },
        {
            field: "delivery_method",
            headerName: "Delivery Method",
            hide: true,
            width: 140
        },
        {
            field: 'latest_invoice_date',
          headerName: 'Latest Invoice',
          width: 160,
          valueFormatter: function(v) { 
              return v.row.latest_invoice_date  
              ? v.row.latest_invoice_date.split("T")[0]
              : ""
            }
        },
        {
            field: 'last_sent_date',
            headerName: 'Last Sent',
          width: 120,
          valueFormatter: function(v) { 
            return v.row.last_sent_date  
            ? v.row.last_sent_date.split("T")[0]
            : ""
        }
    },
    {
          field: 'last_received_date',
          headerName: 'Last Received',
          width: 160,
          valueFormatter: function(v) { 
              return v.row.last_received_date  
              ? v.row.last_received_date.split("T")[0]
            : ""
        }
    },
        {
            field: "follow_up_date",
            headerName: "Follow Up",
            align: 'right',
            headerAlign: 'center',
            width: 260,
            renderCell: (params) => {
                
                const row = getEntry(params)
                
                return <>
                    <TextField
                        id="date"
                        type="date"
                        style={!row.follow_up_date ? styles.follow_up_input : {}}
                        defaultValue={row.follow_up_date ? row.follow_up_date.split("T")[0] : ""}
                        placeholder=""
                        onChange={e => setFollowUpDate(row, e.target.value)}
                        InputLabelProps={{
                            shrink: true,
                        }}
                    />
                    {!!row.follow_up_date && <span title="Remove Follow-up Date" style={styles.delete_icon} onClick={_ => handleDateRemoval(row)}>❌</span>}
                </>
            }
        },
        {
            field: "notes",
            headerName: "Notes",
            width: 100,
            renderCell: (params) => {
                
                const row = getEntry(params)

                const handleClick = _ => alert(row.notes)
                
                return  row.notes ? <Button onClick={handleClick}>Notes</Button> : null
            }
        },
        {
            field: "send_email",
            headerName: "Send",
            headerAlign: "center",
            sortable: false,
            width: 100,
            renderCell: (params) => {
                
                const row = getEntry(params)
                
                return  <div style={{display: 'flex', justifyContent: "center", width: "100%"}}>
                            
                                {/* <Button onClick={_ => previewEmail(row)}><LaunchIcon /></Button> */}
                            <a className="action-button" href={generateMailToLink(row)}>
                                <Button><LaunchIcon /></Button>
                            </a>
                        </div>
            }
        },
        {
            field: "mark_request",
            headerName: "Mark Request",
            headerAlign: "center",
            align: "center",
            width: 200,
            renderCell: (params) => {
                
                const row = getEntry(params)

                const handleClick = _ => alert("clicked button")
                
                return <div style={{display: 'flex', justifyContent: "center", width: "100%"}}>
                    <Button onClick={_ => markAsSent(row, true)}>Sent</Button>
                    <Button onClick={_ => markAsReceived(row)}>Received</Button>
                </div>
            }
        },
        ];
        
        
        
    return (
        <div style={{ height: "1200px", width: '100%' }}>
            <DataGrid
                rows={requests}
                columns={columns}
                pageSize={20}
                rowsPerPageOptions={[20,50,100]}
                getRowClassName={getRowClassName}
                disableColumnMenu
                autoHeight
                onSelectionModelChange={handleSelectionChange}
                components={{
                    Toolbar: GridToolbar,
                }}
                />
        </div>
    )
}