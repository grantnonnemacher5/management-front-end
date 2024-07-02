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
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    transition: 'background-color 0.3s ease',
    '@media (max-width: 700px)': {
      minHeight: "100vh"
    },
   
  },
}), { index: 1 });



export default function YearOverYearChartContainer({showPropertySelect, sendHeight}) {
  
  let { id } = useParams();
  const classes = useStyles();
  const [properties, setProperties] = useState([])
  const {setActiveTheme, activeTheme} = useContext(UserContext)
  const [selectedProperties, setSelectedProperties] = useState([])
  const [modeString, setModeString] = useState("")
  const { search } = useLocation();
  const queryParams = Object.fromEntries(new URLSearchParams(search).entries())
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  return(
    <div>
      <Paper elevation={0} style={{
        backgroundColor: activeTheme.palette.background.paper,
        color: activeTheme.palette.text.primary,
        transition: 'background-color 0.3s ease',
        border: 'none',
        boxShadow: 'none',
        minHeight: !queryParams.embed ? '100vh' : undefined,
        padding: 8
      }}>
        <WidgetContext.Provider value={{windowWidth, setWindowWidth, modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties}}>
          <YearOverYearChart sendHeight={sendHeight} propertyId={id} propertySelect={showPropertySelect} {...queryParams} />
        </WidgetContext.Provider>
        {queryParams.showLogo && <div style={{display: 'flex', justifyContent: 'center',  alignItems: 'flex-end'}}>
          <img style={{margin: 20, height: 36, width: 153}}src={logo} />
        </div>}
      </Paper>
    </div>
  )

}