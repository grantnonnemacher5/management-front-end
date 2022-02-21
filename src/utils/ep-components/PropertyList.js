import React, {useEffect, useContext} from 'react';
import {Button} from "@material-ui/core"
import {DataGrid} from "@material-ui/data-grid"
import Loader from "react-loader-spinner";
import WidgetContext from "../../contexts/WidgetContext"
import axiosAuth from '../axiosWithAuth';
import axios from 'axios';




export default function PropertyList() {
    // get properties list
    const {properties, setProperties, selectedProperties, setSelectedProperties} = useContext(WidgetContext)

    useEffect(_ => {
        axiosAuth().get("/properties")
            .then(r => setProperties(r.data.properties))
            .catch(console.error)
    }, [])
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
                setSelectedProperties([...selectedProperties, +thisRow.id])
                return thisRow.id
              };
              return <Button onClick={onClick}>View</Button>;
            }
        },
        { field: 'id', hide: true },
        { field: 'name', headerName: 'Name', flex: 0.3 },
        { field: 'created_at', renderCell: params => new Date(params.value).toLocaleString(), headerName: 'Created At', width: 200 },
        {
          field: 'status',
          headerName: 'Status',
          width: 250,
        }
      ];


    return (
        <div>
                
            {!!properties.length 
                ? <DataGrid autoHeight rows={properties} columns={columns} pageSize={10} />
                : <Loader
                type="Oval"
                color="orange"
                height={40}
                width={40} />
            }
        </div>
    )
}

