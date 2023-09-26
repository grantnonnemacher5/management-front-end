import {Select, MenuItem, Menu} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"

export default function UamSelect({li, liIndex, liType, setGptBill, disabled}) {
    
    const {uams} = useContext(GPTBillContext)
    const [selectedUam, setSelectedUam] = useState(null)
    const handleUamChange = e => {
        const uamId = e.target.value;
        setGptBill(prevState => {
            if (liType == "charge") {
                const newCharges = [...prevState.charges];
                newCharges[liIndex].utility_account_meter_id = uamId;
                return { ...prevState, charges: newCharges };

            } else {
                const newUsages = [...prevState.usages];
                newUsages[liIndex].utility_account_meter_id = uamId;
                return { ...prevState, usages: newUsages };
            }
        });
    }


    useEffect(_ => {
        if (uams.length) {
            const newSelection = uams.find(uam => [uam.meter_num, uam.um_meter_num].includes(li.meter_num)) || uams[0]
            setSelectedUam(newSelection && newSelection.id)
            handleUamChange({target: {value: newSelection.id}})
        }
    },[uams])
    return (
        !!uams.length && <Select
        value={li.utility_account_meter_id || selectedUam}
        onChange={handleUamChange}
        disabled={disabled}
        >
            {uams.map(uam => <MenuItem key={uam.id} value={uam.id}>{uam.meter_num || uam.um_meter_num} - {uam.display_name}</MenuItem>)}
        </Select>
    )
}