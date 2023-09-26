import {useContext} from "react"
import {Select, MenuItem, Autocomplete, TextField} from "@material-ui/core"
import TextractContext from "../../../../contexts/TextractContext";


const CompanySelect = ({isDisabled}) => {
    const {selectedUtilityCompany, utilityCompanies, setSelectedUtilityCompany} = useContext(TextractContext)
    const handleChange = (e, newValue) => {
        setSelectedUtilityCompany(!newValue ? null : utilityCompanies.find(uc => uc.id == newValue.id))
    }
    return (
    <Autocomplete
        options={utilityCompanies}
        disabled={isDisabled}
        value={selectedUtilityCompany}
        onChange={handleChange}
        getOptionLabel={(option) => option.name}
        style={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Utility" variant="outlined" />}
    /> 
    )   
}
export default CompanySelect;