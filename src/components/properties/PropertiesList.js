import React, {useState, useEffect} from "react";
import { Button, Typography, capitalize} from "@material-ui/core";
import {DataGrid} from '@material-ui/data-grid';
import {Link} from 'react-router-dom';
import './PropertiesList.scss';
import axiosWithAuth from "../../utils/axiosWithAuth";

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
        { field: 'created_at', renderCell: params => new Date(params.value).toLocaleString(), headerName: 'Submitted At', width: 200 },
        {
          field: 'workflow_state',
          renderCell: params => capitalize(params.value),
          headerName: 'Status',
          width: 250,
        }
      ];

    const [properties, setProperties] = useState([])
    useEffect(_ => {
        axiosWithAuth().get(`/properties/onboarding`)
        .then(r => {
            console.log(r.data)    
            setProperties(r.data)
        })
        .catch(err => console.log(err))
    }, [])
    return(
        <>
            <Typography variant='h5' style={{margin: 10}}>
                My Properties
                <Link className="unstyled-link" to="/properties/new"><Button id='add-property-button' variant='contained'>+</Button></Link>
            </Typography>

            <div style={{height: 400, width: "100%"}}>
                {!!properties.length && <DataGrid rows={properties} columns={columns} pageSize={10} />}
            </div>
        </>
    )
}