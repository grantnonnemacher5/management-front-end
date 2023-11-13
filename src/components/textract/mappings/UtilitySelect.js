import {Select, MenuItem} from "@material-ui/core"
import {useState, useEffect} from "react"
import axiosAuth from "../../../utils/axiosWithAuth"
import CompanySelect from "./UtilitySelect"

export default ({utilities, selectedUtility, setSelectedUtility}) => {

  useEffect(_ => {
    if (utilities[0] && !selectedUtility) setSelectedUtility(utilities[0])
  }, [utilities])

  useEffect(_ => {
    console.log(utilities)
    console.log(selectedUtility)
  }, [selectedUtility])

  const handleUtilityChange = e => setSelectedUtility(utilities.find(u => u.id == e.target.value))

  return (
      <Select
        variant="outlined"
        value={selectedUtility && selectedUtility.id} 
        onChange={handleUtilityChange}
      >
        {utilities.map(u => <MenuItem key={u.id} value={u.id}>{u.name} {u.has_unmapped && "🔴"}</MenuItem>)}
      </Select>
    )
  }