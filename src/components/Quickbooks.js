import React, {useEffect} from 'react';
import {Button} from "@material-ui/core"
import axios from 'axios';

export default function Quickbooks() {
    

    const getAuthUrl = _ => {
        axios.get(`${process.env.REACT_APP_EP_API_URL}/quickbooks/auth/get_auth_url`)
            .then(r => console.log(r))
            .catch(console.error)
    }

    return(
        <>
            <h1>Hi from Quickbooks.js</h1>
            <Button 
                onClick={getAuthUrl}
                variant="contained">
                    Get Auth Url
            </Button>
        </>
    )
}