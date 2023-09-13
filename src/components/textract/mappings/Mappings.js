import {useState, useEffect} from "react"
import UtilitySelect from "./UtilitySelect"
import axiosAuth from "../../../utils/axiosWithAuth"

export default ({}) => {
  const [utilities, setUtilities] = useState([])
  const [selectedUtility, setSelectedUtility] = useState(null)
  useEffect(_ => {
    axiosAuth().get("/admin/textract_bills/mappings/utilities")
      .then(r => setUtilities(r.data.utilities))
      .catch(err => console.log(err.response))
  }, [])

  useEffect(_ => {
    if (selectedUtility) {
      // populate line items
    }
  }, [selectedUtility])
  return (
    <div className="mappings-pane">
      <UtilitySelect 
        utilities={utilities}
        selectedUtility={selectedUtility}
        setSelectedUtility={setSelectedUtility}
      />
    </div>
    // company selector
    // list with charge/usage defs dropdowns
    
    )
  }