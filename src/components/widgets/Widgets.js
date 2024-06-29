import {useEffect} from 'react'
import {Route, useLocation} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
import YearOverYearChartContainer from '../../utils/ep-components/YearOverYearChart/YearOverYearChartContainer'
import {tokenIsExpired} from "../helpers/token-helpers"
import "./Widgets.scss"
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
        <Route exact path='/widgets/yearoveryearchart' render={_ => <YearOverYearChartContainer showPropertySelect={true} />} />
        <Route path='/widgets/:id/yearoveryearchart' component={YearOverYearChartContainer} />
    </div>
}