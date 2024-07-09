import React, {useState, useContext, useEffect, useMemo} from 'react';
import WidgetContext from "../../../contexts/WidgetContext"
import YearOverYearChart from "./YearOverYearChart"
import { useParams, useLocation } from 'react-router-dom';
import UserContext from '../../../contexts/UserContext';
import {Paper, makeStyles, Modal} from "@material-ui/core"
import logo from "../../../images/branding/logo.png";
import YoyModal from "./YoyModal"

export default function YearOverYearChartContainer({showPropertySelect, sendHeight, queryParams}) {
  
  let { id } = useParams();
  const [properties, setProperties] = useState([])
  const {setActiveTheme, activeTheme} = useContext(UserContext)
  const [selectedProperties, setSelectedProperties] = useState([])
  const [modeString, setModeString] = useState("")
  const [openModal, setOpenModal] = useState(false);

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  console.log("queryParams", queryParams)

  return(
    <div>
      <Paper elevation={0} style={{
        backgroundColor: activeTheme.palette.background.paper,
        color: activeTheme.palette.text.primary,
        transition: 'background-color 0.3s ease',
        border: 'none',
        boxShadow: 'none',
        minHeight: !queryParams.embed ? '100vh' : undefined,
        padding: 8,
        maxWidth: 1200,
        margin: '0 auto'
      }}>
        <WidgetContext.Provider value={{windowWidth, setWindowWidth, modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties, openModal, handleOpenModal, handleCloseModal, queryParams}}>
          <YearOverYearChart sendHeight={sendHeight} propertyId={id} propertySelect={showPropertySelect} {...queryParams} />
          <YoyModal
            open={openModal}
            onClose={handleCloseModal}
          />
        </WidgetContext.Provider>
        {queryParams.showLogo && <div style={{display: 'flex', justifyContent: 'center',  alignItems: 'flex-end', backgroundColor: activeTheme.palette.mode === 'dark' ? '#000' : 'transparent', borderRadius: activeTheme.palette.mode === 'dark' ? '8px' : '0', width: 180, margin: '0 auto'}}>
          <img style={{margin: 20, height: 36, width: 153}} src={logo} />
        </div>}
      </Paper>
    </div>
  )

}