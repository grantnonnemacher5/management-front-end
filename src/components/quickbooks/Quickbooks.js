import React, {useEffect} from 'react';
import {Button} from "@material-ui/core"
import axios from 'axios';
import QuickbooksCompanyGrid from "./QuickbooksCompanyGrid";

export default function Quickbooks() {
    const [customerList, setCustomerList] = React.useState([])
    

    const getAuthUrl = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/authUri`)
            .then(r => window.open(r.data))
            .catch(console.error)
    }

    const getAllCustomers = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/customerReadAll`)
            .then(r => {
                console.log(r)
                setCustomerList(r.data.QueryResponse.Customer)
            })
            .catch(console.error)
    }

    return(
        <>
            <h1>Quickbooks</h1>
            <Button 
                onClick={getAuthUrl}
                variant="contained">
                    Get Auth Url
            </Button>

            <h2>List My Customers</h2>
            <Button
                onClick={getAllCustomers}
                variant="contained">
                    Get Customer List
                </Button>
            <QuickbooksCompanyGrid 
                companies={customerList} />
        </>
    )
}