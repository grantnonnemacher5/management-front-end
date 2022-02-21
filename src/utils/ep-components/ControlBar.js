import React, {useContext} from "react";
import {Button} from "@material-ui/core"
import WidgetContext from "../../contexts/WidgetContext";

export default function ControlBar() {

    const {selectedProperties, setSelectedProperties} = useContext(WidgetContext)

    return(
        <>
            <Button align='left' onClick={_ => setSelectedProperties([])}>Back</Button>
        </>
    )

}