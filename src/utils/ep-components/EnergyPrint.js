import React, {useState} from 'react';
import WidgetContext from "../../contexts/WidgetContext"
import PropertyList from "./PropertyList"
import PropertyChart from "./PropertyChart"
import ControlBar from "./ControlBar"
import XCChart from "./XCChart"
import {Paper, Typography} from "@material-ui/core"

export default function EnergyPrint() {

  const [properties, setProperties] = useState([])
  const [selectedProperties, setSelectedProperties] = useState([])
  const [view, setView] = useState("list")
  const [modeString, setModeString] = useState("")

  const cardStyles = {
    padding: 15,
    margin: "50px auto",
    maxWidth: 1200,
    height: 630
  }

  return(
    <>
    <br/>
    <Typography variant='h2'>EP API Demo</Typography>
    <Paper style={cardStyles} elevation={3}>
      <WidgetContext.Provider value={{modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties}}>
        <XCChart />
        {/* {
          !selectedProperties.length
          ? <PropertyList />
          : <> 
            <ControlBar />
            <PropertyChart />
          </>
        } */}
      </WidgetContext.Provider>
    </Paper>
    </>
  )

}