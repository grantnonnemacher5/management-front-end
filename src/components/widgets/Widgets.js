import {useEffect} from 'react'
import {Route, useLocation} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
import {tokenIsExpired} from "../helpers/token-helpers"
export default function Widgets() {

    const location = useLocation();
    useEffect( _ => {
        const urlJwt = new URLSearchParams(location.search).get('jwt')
        if (urlJwt && (!localStorage.getItem('jwt') || tokenIsExpired())) { 
            localStorage.setItem("jwt", urlJwt)
            window.location.reload()
        }
        
    }, [])
    return <div>
        <Route path='/widgets/intervalchart' component={EnergyPrint} />
    </div>
}