import React, {useContext} from "react";
import {Button} from "@material-ui/core"
import WidgetContext from "../../contexts/WidgetContext";

export default function ControlBar({data, setData, allData, chartReference, timeInterval, setTimeInterval}) {

    const {selectedProperties, setSelectedProperties} = useContext(WidgetContext)

    const setDataThreshold = timeInMs => {
        setTimeInterval(timeInMs)
        const newData = {
            ...allData,
            datasets: [{...allData.datasets[0], data: allData.datasets[0].data.filter(d => d.x > Date.now() - timeInMs )}]
        }
        newData.labels = newData.labels.slice(newData.labels.length - newData.datasets[0].data.length)
        console.log(newData)
        setData(newData)
        setTimeout(_ => {console.log(chartReference); chartReference.draw()}, 500)
    }

    return(
        <>
            <Button align='left' variant={timeInterval === 900000 ? "contained" : "outlined"} onClick={_ => setDataThreshold(900000)}>15m</Button>
            <Button align='left' variant={timeInterval === 3600000 ? "contained" : "outlined"} onClick={_ => setDataThreshold(3600000)}>1h</Button>
            <Button align='left' variant={timeInterval === 86400000 ? "contained" : "outlined"} onClick={_ => setDataThreshold(86400000)}>1d</Button>
            <Button align='left' variant={timeInterval === 604800000 ? "contained" : "outlined"} onClick={_ => setDataThreshold(604800000)}>1w</Button>

        </>
    )

}