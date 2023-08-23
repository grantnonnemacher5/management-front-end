import {Checkbox, FormControlLabel} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"

export default function UamSelect({li, liIndex, liType, setGptBill}) {
    
    const {uams} = useContext(GPTBillContext)
    const [selectedUam, setSelectedUam] = useState(null)
    const handleApplicableChange = e => {
        const checked = e.target.checked;
        setGptBill(prevState => {
            if (liType == "charge") {
                const newCharges = [...prevState.charges];
                newCharges[liIndex].applicable = checked;
                return { ...prevState, charges: newCharges };

            } else {
                const newUsages = [...prevState.usages];
                newUsages[liIndex].applicable = checked;
                return { ...prevState, usages: newUsages };
            }
        });
    }


    useEffect(_ => {

        handleApplicableChange({target: {checked: li.applicable == undefined ? true : !!li.applicable}})
    },[])
    return (

            <Checkbox
                checked={!!li.applicable}
                onChange={handleApplicableChange}
                color="primary"
            />

    )
}