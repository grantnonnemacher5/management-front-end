import React, {useState, useEffect} from "react";
import { Container, Button, Typography, capitalize} from "@material-ui/core";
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
    const [loaded, setLoaded] = useState(false)
    useEffect(_ => {
        axiosWithAuth().get(`/properties/onboarding`)
        .then(r => {
            // lots more data here, can populate edit form!
            console.log(r.data)    
            setProperties(r.data)
            setLoaded(true)
        })
        .catch(err => console.log(err))
    }, [])
    return(
        <>
            <Typography variant='h4' style={{marginTop: 30, marginBottom: 10}}>
                My Properties
                <Link className="unstyled-link" to="/properties/new"><Button id='add-property-button' variant='contained'>+</Button></Link>
            </Typography>

            <div style={{height: "80vh", width: "100%"}}>
                {!properties.length && loaded
                  ? <Typography variant='h5' >You haven't added any properties yet.</Typography> 
                  : <DataGrid rows={properties} columns={columns} pageSize={10} />}
            </div>
        </>
    )
}