import {useEffect, useState, useContext} from 'react'
import {Route, useLocation, useParams} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
import YearOverYearChartContainer from '../../utils/ep-components/YearOverYearChart/YearOverYearChartContainer'
import {tokenIsExpired} from "../helpers/token-helpers"
import "./Widgets.scss"
import WidgetContext from '../../contexts/WidgetContext'
import UserContext from '../../contexts/UserContext'
export default function Widgets() {
    const { search } = useLocation();
    const queryParams = Object.fromEntries(new URLSearchParams(search).entries());

    const [properties, setProperties] = useState([])
    const [selectedProperties, setSelectedProperties] = useState([])
    const [modeString, setModeString] = useState("")
    const [openModal, setOpenModal] = useState(false);
    const {widgetOptions} = useContext(UserContext)
  
    const handleOpenModal = () => setOpenModal(true);
    const handleCloseModal = () => setOpenModal(false);
  
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    
    const sendHeight = () => {
        const height = document.body.scrollHeight;
        console.log("Sending height of ", height)
        window.parent.postMessage(height, "*"); // Make sure to replace with your actual domain
    }

    useEffect( _ => {
        const urlJwt = new URLSearchParams(search).get('jwt')
        if (urlJwt && (!localStorage.getItem('jwt') || tokenIsExpired())) { 
            localStorage.setItem("jwt", urlJwt)
            window.location.reload()
        }

        sendHeight();
    
        // Optional: Send height on window resize
        window.addEventListener('resize', sendHeight);
        return () => window.removeEventListener('resize', sendHeight);
        
    }, [])
    return (
        <WidgetContext.Provider value={{windowWidth, setWindowWidth, modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties, openModal, handleOpenModal, handleCloseModal, widgetOptions, queryParams}}>
            <div style={{minHeight: widgetOptions.embed ? undefined : '100vh'}}>
                <Route path='/widgets/intervalchart' component={EnergyPrint} />
                <Route exact path='/widgets/yearoveryear' render={_ => <YearOverYearChartContainer widgetOptions={widgetOptions} sendHeight={sendHeight} showPropertySelect={true} />} />
                <Route path='/widgets/:id/yearoveryear' render={_ => <YearOverYearChartContainer widgetOptions={widgetOptions} sendHeight={sendHeight} showPropertySelect={false} />} />
            </div>
        </WidgetContext.Provider>
    )
}