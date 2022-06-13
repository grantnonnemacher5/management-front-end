import React, {useState, useContext} from "react"
import { DataGrid, GridToolbar } from '@material-ui/data-grid';
import {Button, TextField, Link, Typography, Select, MenuItem, InputLabel} from "@material-ui/core"
import LaunchIcon from '@material-ui/icons/Launch';
import NotificationsActiveIcon from '@material-ui/icons/NotificationsActive';
import axiosAuth from "../../utils/axiosWithAuth";



export default function QuickbooksCompanyGrid({companies, epCompanies, mapCompaniesTogether}) {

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



    const setQboId = function(cId, qboId) {
        axiosAuth().post(`/delivery/updateQboId`, {
            id: cId,
            qbo_id: qboId
        })
        .then(function(r) {
            mapCompaniesTogether()
            console.log(r)
        })
        .catch(function(e){
            console.log(e)
        })
    }

    const INITIAL_COLUMNS = [
        {
            field: 'Id', 
            headerName: 'QBO ID', 
            headerAlign: "center", 
            width: 100
        },
        {
            field: 'CompanyName', 
            headerName: 'Company Name', 
            headerAlign: "center", 
            width: 300
        },
        {
            field: 'DisplayName', 
            headerName: 'Company Display Name', 
            headerAlign: "center", 
            width: 300
        },
/*         {
            field: 'ParentRef.value',  //this destructure didn't pull in a value even when one exists
            headerName: 'C1 Company Id', 
            headerAlign: "center", 
            width: 350
        }, */
        {
            field: "paired_company",
            headerName: "Ep Company",
            headerAlign: "center",
            align: "center",
            width: 500,
            renderCell: (params) => {
                
                const row = getEntry(params)
                //const [assignedEpC, setAssignedEpC] = useState([])
                
                return (
                    <>
                        <Select
                            variant='outlined' 
                            id="ep-company-select"
                            fullWidth
                            name=""
                            //value={row.epc_id || ""}
                            defaultValue={row.epc_id || ""}
                            onChange={e => setQboId(e.target.value,row.Id)}
                        >
                            {epCompanies.map(epC => 
                                <MenuItem key={epC.id} value={epC.id}>{epC.name}</MenuItem>
                            )}
                        </Select>
                    </>
                )
            }
        },
        {
            field: 'Balance', 
            headerName: 'Balance', 
            headerAlign: "center", 
            width: 120
        }
    ]

    return (
        <DataGrid
        getRowId={companies => companies.Id}
        rows={companies}
        columns={INITIAL_COLUMNS}
        rowsPerPageOptions={[20,50,100]}
        autoHeight
        components={{
            Toolbar: GridToolbar,
        }}
        />
    )
}