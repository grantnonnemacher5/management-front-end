import {useEffect} from 'react'
import {Route, useLocation} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
import YearOverYearChartContainer from '../../utils/ep-components/YearOverYearChart/YearOverYearChartContainer'
import {tokenIsExpired} from "../helpers/token-helpers"
import "./Widgets.scss"
export default function Widgets() {

    const location = useLocation()
    const { search } = useLocation();
    const queryParams = Object.fromEntries(new URLSearchParams(search).entries());
    if (queryParams.selectedPropertyIds) {
        queryParams.selectedPropertyIds = queryParams.selectedPropertyIds.split(',');
    }
    
    const sendHeight = () => {
        const height = document.body.scrollHeight;
        console.log("Sending height of ", height)
        window.parent.postMessage(height, "*"); // Make sure to replace with your actual domain
    }

    useEffect( _ => {
        const urlJwt = new URLSearchParams(location.search).get('jwt')
        if (urlJwt && (!localStorage.getItem('jwt') || tokenIsExpired())) { 
            localStorage.setItem("jwt", urlJwt)
            window.location.reload()
        }

        sendHeight();
    
        // Optional: Send height on window resize
        window.addEventListener('resize', sendHeight);
        return () => window.removeEventListener('resize', sendHeight);
        
    }, [])
    return <div style={{minHeight: queryParams.embed ? undefined : '100vh'}}>
        <Route path='/widgets/intervalchart' component={EnergyPrint} />
        <Route exact path='/widgets/yearoveryear' render={_ => <YearOverYearChartContainer queryParams={queryParams} sendHeight={sendHeight} showPropertySelect={true} />} />
        <Route path='/widgets/:id/yearoveryear' render={_ => <YearOverYearChartContainer queryParams={queryParams} sendHeight={sendHeight} showPropertySelect={false} />} />
    </div>
}