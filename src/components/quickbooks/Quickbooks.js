import React, {useEffect, useState} from 'react';
import {Button} from "@material-ui/core"
import axios from 'axios';
import QuickbooksCompanyGrid from "./QuickbooksCompanyGrid";
import axiosAuth from "../../utils/axiosWithAuth";

export default function Quickbooks() {
    const [customerList, setCustomerList] = useState([])
    const [authenticated, setAuthenticated] = useState(false)
    const [epCompanies, setEpCompanies] = useState([])
    const [gridReady, setGridReady] = useState(false)

    const revokeAccessToken = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/revokeAccessToken`)
            .then(r => setAuthenticated(false))
            .catch(console.error)
    }

    const getAuthUrl = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/authUri`)
            .then(r => window.location.assign(r.data))
            .catch(console.error)
    }

    const getAllCustomers = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/customerReadAll`)
            .then(r => {
                console.log(r)
                setCustomerList(r.data.QueryResponse.Customer)
                setAuthenticated(true)
            })
            .catch(function(e) {
                //this could intelligently handle different error statuses
                setAuthenticated(false)
            })
    }

    const getEnergyprintCompanies = _ => {
        axiosAuth().get(`/delivery/companiesListWhere`)
            .then(r => {
                console.log(r)
                setEpCompanies(r.data.companies) //do sorting here
            })
            .catch(function(e) {
                //nothing for now?
            })
    }

    const sortByCompanyName = arr => {
        return arr.sort((a, b) => {
                const textA = a.name.toUpperCase()
                const textB = b.name.toUpperCase()
                return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
        })
    }

    const mapCompaniesTogether = (c_id, qbo_id) =>{
        let newEpCompanies = epCompanies
        if (c_id && qbo_id) { //empty id would be falsey
            const epCompanyToEdit = epCompanies.find(c => c.id == c_id)
            epCompanyToEdit.qbo_id = qbo_id
            newEpCompanies = [...epCompanies.filter( c => c.id != c_id ), epCompanyToEdit]
        }
        if (customerList.length && epCompanies.length) {
            const mappedCompanies = newEpCompanies.filter(c => c.qbo_id)
            const newCustomerList = customerList
            mappedCompanies.forEach(epc => {
                newCustomerList.find(qbc => qbc.Id == epc.qbo_id).epc_id = epc.id
            })
            console.log("this is the new customer List:")
            console.log(newCustomerList)
            setCustomerList(newCustomerList)
            setEpCompanies(newEpCompanies) 
            console.log("this is the updated Customer List:")
            console.log(customerList)
        }
    }
    const handleGridReady = _ => {
        if (!gridReady && customerList.some(c => c.epc_id)) setGridReady(true) 
    }

    
    useEffect( _ => setTimeout(_ => setGridReady(true), 3000) , []) // assume no qbo ids after 10 seconds and render the grid, should only happen on first use.
    useEffect(getAllCustomers, [])
    useEffect(getEnergyprintCompanies, [])
    useEffect(mapCompaniesTogether, [epCompanies, authenticated])
    useEffect(handleGridReady, [customerList])

    return(
        <>
            <h1>Quickbooks</h1>
            {authenticated 
            ? 
                <>
                    <div>
                        <Button
                            onClick={revokeAccessToken}
                            variant="contained">Revoke QB Access</Button>
                    </div>
{/*                     <h2>List My Customers</h2>
                    <Button
                        onClick={getAllCustomers}
                        variant="contained">
                            Get Customer List
                        </Button> */}
                    {gridReady && <QuickbooksCompanyGrid 
                        companies={customerList}
                        epCompanies={sortByCompanyName(epCompanies)}
                        mapCompaniesTogether = {mapCompaniesTogether} />}
                </>
            :
                <Button 
                    onClick={getAuthUrl}
                    variant="contained">
                        Get Auth Url
                </Button>
            }

        </>
    )
}