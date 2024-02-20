import {Select, MenuItem, Menu} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"
import TextractContext from "../../../../contexts/TextractContext"

export default function UamSelect({li, liIndex, liType, setGptBill, disabled}) {
    const {selectedTextractBill} = useContext(TextractContext)
    const {uams} = useContext(GPTBillContext)
    const [selectedUam, setSelectedUam] = useState(null)
    const handleUamChange = e => {
        console.log("changing uam to id:", e.target.value)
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

    const meterNumberMatches = (li, uam) => {
        console.log("comparing meter numbers. LI:", li.meter_num, "DB:", [uam.meter_num, uam.um_meter_num])
        return [uam.meter_num, uam.um_meter_num].includes(li.meter_num)
    }

    const chooseUam = (li, uams, textractBill) => {
        let chosenUam;
        if (!li.description) return uams[0]
        if (/sewer|wastewater|w\/w/i.test(li.description.replace(/\s/g, ""))) {
            chosenUam = uams.find(uam => uam.display_name.includes("Sewer") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Sewer"))
            if (chosenUam) return chosenUam
        } else if (/StormWater/i.test(li.description.replace(/\s/g, ""))) {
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
        } else if (/sprinkler/i.test(li.description)) {
            chosenUam = uams.find(uam => uam.display_name.includes("Irrigation") && meterNumberMatches(li, uam))
            chosenUam = chosenUam || uams.find(uam => uam.display_name.includes("Irrigation"))
            if (chosenUam) return chosenUam
        } else if (/water|potable/i.test(li.description)) {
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
        console.log("Choosing UAM...")
        chosenUam = chosenUam || 
                    uams.find(uam => meterNumberMatches(li, uam) ||
                    uam.utility_meter_id == textractBill.utility_meter_id ||
                    meterNumberMatches(textractBill, uam))

        if (chosenUam) {
            console.log("returning chosen UAM", chosenUam)
            return chosenUam
        }

        return uams[0]
    }


    useEffect(_ => {
        if (uams.length) {
            const newSelection = chooseUam(li, uams, selectedTextractBill)
            setSelectedUam(newSelection && newSelection.id)
            handleUamChange({target: {value: newSelection.id}})
        }
    },[uams])
    return (
        !!uams.length && <Select
        value={li.utility_account_meter_id ||
            selectedUam}
        onChange={handleUamChange}
        disabled={disabled}
        >
            {uams.map(uam => <MenuItem key={uam.id} value={uam.id}>{uam.meter_num ||
            uam.um_meter_num} - {uam.display_name}</MenuItem>)}
        </Select>
    )
}