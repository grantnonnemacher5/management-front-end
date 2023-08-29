import {Select, MenuItem} from "@material-ui/core"
import {useContext, useState, useEffect} from "react"
import GPTBillContext from "../../../../contexts/GPTBillContext"
import {titleize} from "../../../helpers/string-helpers"

export default function UsageTypeSelect({usage, liIndex, setGptBill}) {
    const UTILITY_USAGE_TYPES = [
        {id:1,	name:"general_usage"},
        {id:2,	name:"demand_consumption"}
    ]
    const handleUsageTypeChange = e => {
        const usageTypeId = e.target.value;
        setGptBill(prevState => {
            const newUsages = [...prevState.usages];
            newUsages[liIndex].utility_usage_type_id = usageTypeId;
            return { ...prevState, usages: newUsages };
        });
    }

    return (
        <Select
            value={usage.utility_usage_type_id || 'blank'}
            onChange={handleUsageTypeChange}
        >
            <MenuItem key={'none'} value={'blank'}>Select Usage Type</MenuItem>
            {UTILITY_USAGE_TYPES.map(ct => <MenuItem key={ct.id} value={ct.id}>{titleize(ct.name)}</MenuItem>)}
        </Select>
    )
}