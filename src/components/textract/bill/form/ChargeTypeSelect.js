import {Select, MenuItem} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"
import {titleize} from "../../../helpers/string-helpers"
import { UTILITY_CHARGE_TYPES, UNFOCUSABLE_PROPS } from "../../../helpers/constants"
import { useUser } from "../../../../contexts/UserContext"
import { getMappedCompanyText } from "../../../../shared/clientLineItems";

export default function ChargeTypeSelect({charge, liIndex, setGptBill, disabled, li}) {

    const {user} = useUser()

    const handleChargeTypeChange = e => {
        const chargeTypeId = e.target.value;
        setGptBill(prevState => {
            const newCharges = [...prevState.charges];
            const liIndex = newCharges.findIndex(c => c.id == charge.id)
            newCharges[liIndex].utility_charge_type_id = chargeTypeId;
            return { ...prevState, charges: newCharges };
        });
    }

    return (
        <Select
            value={charge.utility_charge_type_id || 'blank'}
            onChange={handleChargeTypeChange}
            disabled={disabled}
            {...UNFOCUSABLE_PROPS}
        >
            <MenuItem key={'none'} value={'blank'}>Select Charge Type</MenuItem>
            {UTILITY_CHARGE_TYPES.filter(ct => ct.id != 8).map(ct => { console.log("user", user); console.log("Buildling charge type select for", ct.name, "for company", user.company_id) ; return <MenuItem key={ct.id} value={ct.id}>{titleize(getMappedCompanyText(ct.name, user.company_id))}</MenuItem>})}
        </Select>
    )
}