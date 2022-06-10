import React, {useState, useContext} from "react"
import { DataGrid, GridToolbar  } from '@material-ui/data-grid';
import {Button, TextField, Link, Typography} from "@material-ui/core"
import LaunchIcon from '@material-ui/icons/Launch';
import NotificationsActiveIcon from '@material-ui/icons/NotificationsActive';



export default function QuickbooksCompanyGrid({companies}) {
    const INITIAL_COLUMNS = [
        {
            field: 'Id', 
            headerName: 'DataGrid uuid', 
            headerAlign: "center", 
            width: 150
        },
        {
            field: 'DisplayName', 
            headerName: 'Company Display Name', 
            headerAlign: "center", 
            width: 350
        },
        {
            field: 'CompanyName', 
            headerName: 'Company Name', 
            headerAlign: "center", 
            width: 350
        },
        {
            field: 'Balance', 
            headerName: 'Outstanding Balance', 
            headerAlign: "center", 
            width: 200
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