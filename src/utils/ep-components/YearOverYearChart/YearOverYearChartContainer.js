import React, {useState, useContext, useEffect} from 'react';
import WidgetContext from "../../../contexts/WidgetContext"
import YearOverYearChart from "./YearOverYearChart"
import { useParams, useLocation } from 'react-router-dom';
import UserContext from '../../../contexts/UserContext';
import {Paper} from "@material-ui/core"
import logo from "../../../images/branding/logo.png";

export default function YearOverYearChartContainer({showPropertySelect}) {
  let { id } = useParams();
  const [properties, setProperties] = useState([])
  const {setActiveTheme, activeTheme} = useContext(UserContext)
  const [selectedProperties, setSelectedProperties] = useState([])
  const [modeString, setModeString] = useState("")
  const { search } = useLocation();
  const queryParams = Object.fromEntries(new URLSearchParams(search).entries())
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const cardStyles = {
    padding: 10,
    margin: "0 auto",
    maxWidth: 2800,
    border: "2px solid #ccc", // Added border for widget-like appearance
    borderRadius: "10px", // Added border radius for rounded corners
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)" // Enhanced shadow for depth
  }

  return(
    <>
    <Paper style={cardStyles} elevation={3}>
      <WidgetContext.Provider value={{windowWidth, setWindowWidth, modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties}}>
        <YearOverYearChart propertyId={id} propertySelect={showPropertySelect} {...queryParams} />
      </WidgetContext.Provider>
      {queryParams.showLogo && <div style={{display: 'flex', justifyContent: 'center'}}>
        <img style={{margin: 20, height: 24, width: 102}}src={logo} />
      </div>}
    </Paper>
    </>
  )

}