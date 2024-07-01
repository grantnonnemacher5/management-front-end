import React, {useState, useContext, useEffect, useMemo} from 'react';
import WidgetContext from "../../../contexts/WidgetContext"
import YearOverYearChart from "./YearOverYearChart"
import { useParams, useLocation } from 'react-router-dom';
import UserContext from '../../../contexts/UserContext';
import {Paper, makeStyles} from "@material-ui/core"
import logo from "../../../images/branding/logo.png";

const useStyles = makeStyles(theme => ({
  cardStyles: {
    padding: 10,
    margin: '0 auto',
    maxWidth: 2800,
    border: '2px solid #ccc',
    borderRadius: '10px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    backgroundColor: theme.palette.background.paper, // Ensure correct theme property usage
    color: theme.palette.text.primary, // Ensure correct theme property usage
    transition: 'background-color 0.3s ease',
  },
}), { index: 1 });



export default function YearOverYearChartContainer({showPropertySelect}) {
  
  let { id } = useParams();
  const classes = useStyles();
  const [properties, setProperties] = useState([])
  const {setActiveTheme, activeTheme} = useContext(UserContext)
  const [selectedProperties, setSelectedProperties] = useState([])
  const [modeString, setModeString] = useState("")
  const { search } = useLocation();
  const queryParams = Object.fromEntries(new URLSearchParams(search).entries())
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(_ => console.log(activeTheme, "in yoychartcontainer"), [activeTheme])

  console.log("Rendering with theme mode:", activeTheme.palette.mode);
  console.log("Background color:", activeTheme.palette.background.paper);

  return(
    <div key={activeTheme.palette.mode}>
      <Paper elevation={3} style={{
  backgroundColor: activeTheme.palette.background.paper,
  color: activeTheme.palette.text.primary,
  transition: 'background-color 0.3s ease'
}}>
        <WidgetContext.Provider value={{windowWidth, setWindowWidth, modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties}}>
          <YearOverYearChart propertyId={id} propertySelect={showPropertySelect} {...queryParams} />
        </WidgetContext.Provider>
        {queryParams.showLogo && <div style={{display: 'flex', justifyContent: 'center'}}>
          <img style={{margin: 20, height: 24, width: 102}}src={logo} />
        </div>}
      </Paper>
    </div>
  )

}