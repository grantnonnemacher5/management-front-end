import React, {useState} from "react";
import {  Paper, TableBody, TableCell, TableContainer, TableHead, TableRow, Table, Card, CardHeader, CardContent, CardActions, Button, Typography} from "@material-ui/core";
import {DataGrid} from '@material-ui/data-grid'
export default function PropertiesList() {

    const columns = [
        {
            width: 100,
            field: " ",
            headerName: "",
            disableClickEventBubbling: true,
            renderCell: (params) => {
              const onClick = () => {
                const api = params.api;
                const fields = api
                  .getAllColumns()
                  .map((c) => c.field)
                  .filter((c) => c !== "__check__" && !!c);
                const thisRow = {};
        
                fields.forEach((f) => {
                  thisRow[f] = params.getValue(f);
                });
        
                return alert(`You clicked ${thisRow.name}`);
              };
        
              return <Button onClick={onClick}>Update</Button>;
            }
        },
        { field: 'name', headerName: 'Name', flex: 0.3 },
        { field: 'created_at', headerName: 'Submitted At', width: 200 },
        {
          field: 'status',
          headerName: 'Status',
          width: 250,
        }

      ];



    const PROPERTY_EXAMPLE = [{
        id: 1,
        name: "Bitcoin HQ",
        created_at: new Date().toLocaleString(),
        status: "Submitted, awaiting review",
    },{
        id: 2,
        name: "Chillin Chillers",
        created_at: new Date().toLocaleString(),
        status: "Submitted, awaiting review"
    },{
        id: 3,
        name: "Grand Forks Energy HQ",
        created_at: new Date().toLocaleString(),
        status: "Submitted, awaiting review"
    },{
        id: 4,
        name: "Nakatomi Plaza",
        created_at: new Date().toLocaleString(),
        status: "User action required"
    }]

    const [properties, setProperties] = useState(PROPERTY_EXAMPLE)
    return(
        <>
        <Typography variant='h5' style={{margin: 10}}>My Properties</Typography>
        <div style={{height: 400, width: "100%"}}>
        <DataGrid rows={PROPERTY_EXAMPLE} columns={columns} pageSize={10} />
        </div>

        {/* <Table aria-label="simple-table">
        <TableHead>
            <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Submitted At</TableCell>
                <TableCell>Status</TableCell>
                <TableCell></TableCell>
            </TableRow>
        </TableHead>
        <TableBody>
            {properties.map(p => 
                <TableRow>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.created_at}</TableCell>
                    <TableCell>{p.status}</TableCell>
                    <TableCell>
                    <Button variant={p.status === "User action required" ? 'contained' : "text"} size="small">
                            Update 
                            { p.status === "User action required" && <span style={{ marginLeft: "3px"}}>!</span> } 
                    </Button>

                    </TableCell>
                </TableRow>
            )}
        </TableBody>

        </Table> */}

        </>
    )
}