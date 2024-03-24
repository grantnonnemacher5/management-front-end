import {Select, MenuItem, Menu} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import TextractContext from "../../../../contexts/TextractContext"
import GPTBillContext from "../../../../contexts/GPTBillContext"
import NotesIcon from '@material-ui/icons/Comment';

export default function UamSelect({li, liIndex, liType, gptBill, setGptBill, disabled, uams, rowId}) {
    const {selectedTextractBill, selectedTextractBillId} = useContext(TextractContext)
    const {setSelectedLi} = useContext(GPTBillContext)
    const [selectedUam, setSelectedUam] = useState(null)
    const handleUamChange = e => {
        const uamId = e.target.value;
        setGptBill(prevState => {
            if (liType == "charge") {
                const newCharges = [...prevState.charges];
                const liIndex = prevState.charges.findIndex(c => c.amount == li.amount && c.description == li.description)
                newCharges[liIndex].utility_account_meter_id = uamId;
                return { ...prevState, charges: newCharges };
                
            } else {
                const newUsages = [...prevState.usages];
                const liIndex = prevState.usages.findIndex(u => u.amount == li.amount && u.description == li.description)
                newUsages[liIndex].utility_account_meter_id = uamId;
                return { ...prevState, usages: newUsages };
            }
        });
    }

    const meterNumberMatches = (li, uam) => {
        if(!li.meter_num) return false
        return [uam.meter_num, uam.um_meter_num].includes(li.meter_num)
    }

    const chooseUam = (li, uams, textractBill) => {
        let chosenUam;

        if (!li.description) return uams[0]
        if (/sewer|wastewater|w\/w/i.test(li.description.replace(/\s/g, ""))) {
            chosenUam = uams.find(uam => uam.display_name.includes("Sewer") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Sewer"))
            if (chosenUam) return chosenUam
        } else if (/StormWater|surfacewater|drainage|storm/i.test(li.description.replace(/\s/g, ""))) {
            chosenUam = uams.find(uam => uam.display_name.includes("Storm") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Storm"))
            if (chosenUam) return chosenUam
        } else if (/electric/i.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Electric") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Electric"))
            if (chosenUam) return chosenUam
        } else if (/Gas/.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Gas") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Gas"))
            if (chosenUam) return chosenUam
        } else if (/lighting/i.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Lighting") && meterNumberMatches(li, uam))
            chosenUam = uams.find(uam => uam.display_name.includes("Electric") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Lighting"))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Electric"))
            if (chosenUam) return chosenUam
        } else if (/sprinkler/i.test(li.description) || /^[3-5]$/.test(li.meter_num)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Irrigation") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Irrigation"))
            if (chosenUam) return chosenUam
        } else if (/water|potable/i.test(li.description) || /^[1-2]$/.test(li.meter_num)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Potable") && meterNumberMatches(li, uam))
            chosenUam = uams.find(uam => uam.display_name.includes("Irrigation") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Potable"))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Irrigation"))
            if (chosenUam) return chosenUam
        } else if (/recycling/i.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Recycling") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Recycling"))
            if (chosenUam) return chosenUam
        } else if (/waste|garbage|dumpster|landfill|shared\s+container/i.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Waste") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Waste"))
            if (chosenUam) return chosenUam
        }

        chosenUam = chosenUam || 
                    uams.find(uam => meterNumberMatches(li, uam)) ||
                    uams.find(uam => uam.utility_meter_id == textractBill.utility_meter_id) ||
                    uams.find(uam => meterNumberMatches(textractBill, uam))

        if (chosenUam) {
            return chosenUam
        }

        return uams[0]
    }


    useEffect(_ => {
        if (li.utility_account_meter_id && !uams.find(uam => uam.id == li.utility_account_meter_id)) {
            handleUamChange({target: {value: null}})
        }
        if (uams.length && !li.utility_account_meter_id) {
            console.log("Pairing LI with uam:", li)
            const newSelection = chooseUam(li, uams, selectedTextractBill)
            console.log("Pairing to", newSelection)
            setSelectedUam(newSelection && newSelection.id)
            handleUamChange({target: {value: newSelection.id}})
        }
    },[uams])

    // useEffect(_ => {
    //     console.log(rowId)
    //     if (uams.length) {
    //         refreshUams()
    //     }
    // },[rowId])

    function refreshUams() {
        if ( uams.length ) {
            const newSelection = chooseUam(li, uams, selectedTextractBill)
            setSelectedUam(newSelection && newSelection.id)
            handleUamChange({target: {value: newSelection.id}})
        }
    }

    return (
        !!uams.length && 
        <>
            <Select
                value={li.utility_account_meter_id || selectedUam}
                onChange={handleUamChange}
                disabled={disabled}
                style={{width: 180}}
            >
                {uams.map(uam => <MenuItem key={uam.id} value={uam.id}>{uam.meter_num ||
                uam.um_meter_num} - {uam.display_name} {!!(uam.association_type == "STANDARD") && `(${uam.association_type})`} {!(uam.status == "Active") && `(${uam.status.toUpperCase()})`}</MenuItem>)}
            </Select>

        </>
    )
}