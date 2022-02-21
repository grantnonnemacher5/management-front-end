import React, {useContext} from "react";
import {Button} from "@material-ui/core"
import WidgetContext from "../../contexts/WidgetContext";

export default function ControlBar() {

    const {selectedProperties, setSelectedProperties, modeString, setModeString} = useContext(WidgetContext)

    return(
        <>
            <Button align='left' onClick={_ => setSelectedProperties([])}>Back</Button>
            <Button align='left' variant={!modeString ? "contained" : ""} onClick={_ => setModeString("")}>Property</Button>
            <Button align='left' variant={modeString === 'energytype' ? "contained" : ""} onClick={_ => setModeString("energytype")}>Energy Type</Button>
            <Button align='left' variant={modeString === 'meters' ? "contained" : ""} onClick={_ => setModeString("meters")}>Meters</Button>

        </>
    )

}