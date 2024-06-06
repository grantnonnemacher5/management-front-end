import React, {useState} from 'react';
import WidgetContext from "../../../contexts/WidgetContext"
import YearOverYearChart from "./YearOverYearChart"
import { useParams } from 'react-router-dom';

export default function YearOverYearChartContainer() {
  let { id } = useParams();
  const [properties, setProperties] = useState([])
  const [selectedProperties, setSelectedProperties] = useState([])
  const [modeString, setModeString] = useState("")

  const cardStyles = {
    padding: 5,
    margin: "0 auto",
    maxWidth: 2800,
    padding: 10,
    height: 630
  }

  return(
    <>
    <br/>
    <div style={cardStyles} elevation={3}>
      <WidgetContext.Provider value={{modeString, setModeString, properties, setProperties, selectedProperties, setSelectedProperties}}>
        <YearOverYearChart propertyId={id} />
      </WidgetContext.Provider>
    </div>
    </>
  )

}