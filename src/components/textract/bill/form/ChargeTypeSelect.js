import {Select, MenuItem} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"
import {titleize} from "../../../helpers/string-helpers"

export default function ChargeTypeSelect({charge, liIndex, setGptBill}) {
    const UTILITY_CHARGE_TYPES = [
        {id:1,	name:"usage_cost"},
        {id:2,	name:"tax_cost"},
        {id:3,	name:"other_applied_cost"},
        {id:4,	name:"other_unapplied_cost"},
        {id:5,	name:"interim_rate_cost"},
        {id:6,	name:"service_cost"},
        {id:7,	name:"demand_cost"}
    ]
    const handleChargeTypeChange = e => {
        const chargeTypeId = e.target.value;
        setGptBill(prevState => {
            const newCharges = [...prevState.charges];
            newCharges[liIndex].utility_charge_type_id = chargeTypeId;
            return { ...prevState, charges: newCharges };
        });
    }

    return (
        <Select
            value={charge.utility_charge_type_id || 'blank'}
            onChange={handleChargeTypeChange}
        >
            <MenuItem key={'none'} value={'blank'}>Select Charge Type</MenuItem>
            {UTILITY_CHARGE_TYPES.map(ct => <MenuItem key={ct.id} value={ct.id}>{titleize(ct.name)}</MenuItem>)}
        </Select>
    )
}