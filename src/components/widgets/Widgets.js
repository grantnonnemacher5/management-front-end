import {useEffect} from 'react'
import {Route, useLocation} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
export default function Widgets() {

    const location = useLocation();
    useEffect( _ => {
        const urlJwt = new URLSearchParams(location.search).get('jwt')
        if (urlJwt) localStorage.setItem("jwt", urlJwt)
        document.getElementById("embedded-react-app").src = document.getElementById("embedded-react-app").src
    }, [])
    return <div>
        <Route path='/widgets/intervalchart' component={EnergyPrint} />
    </div>
}