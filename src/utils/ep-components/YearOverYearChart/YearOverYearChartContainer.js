import React, { useContext } from 'react';
import YearOverYearChart from "./YearOverYearChart"
import UserContext from '../../../contexts/UserContext';
import {Paper, makeStyles, Modal} from "@material-ui/core";
import {useParams} from 'react-router-dom';
import logo from "../../../images/branding/logo.png";
import YoyModal from "./YoyModal";
import WidgetContext from '../../../contexts/WidgetContext';

export default function YearOverYearChartContainer({showPropertySelect, sendHeight, widgetOptions }) {
  let { id } = useParams();
  console.log("params id", id)
  const {setActiveTheme, activeTheme} = useContext(UserContext)
  const {propertyId, openModal, handleCloseModal, queryParams } = useContext(WidgetContext)

  console.log("widgetOptions", widgetOptions)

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
          <YearOverYearChart sendHeight={sendHeight} propertyId={id} propertySelect={showPropertySelect} {...queryParams} {...widgetOptions} />
          <YoyModal
            propertyId={id}
            open={openModal}
            onClose={handleCloseModal}
          />
        {(queryParams.showLogo || widgetOptions.showLogo) && <div style={{display: 'flex', justifyContent: 'center',  alignItems: 'flex-end', backgroundColor: activeTheme.palette.mode === 'dark' ? '#000' : 'transparent', borderRadius: activeTheme.palette.mode === 'dark' ? '8px' : '0', width: 180, margin: '0 auto'}}>
          <img style={{margin: 20, height: 36, width: 153}} src={logo} />
        </div>}
      </Paper>
    </div>
  )

}