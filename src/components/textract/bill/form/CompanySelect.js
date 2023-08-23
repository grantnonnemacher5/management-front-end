import {useContext} from "react"
import {Select, MenuItem, Autocomplete, TextField} from "@material-ui/core"
import GPTBillContext from "../../../../contexts/GPTBillContext";


const CompanySelect = () => {
    const {selectedUtilityCompany, utilityCompanies, setSelectedUtilityCompany} = useContext(GPTBillContext)
    const handleChange = (e, newValue) => {
        setSelectedUtilityCompany(!newValue ? null : utilityCompanies.find(uc => uc.id == newValue.id))
    }
    return (
    <Autocomplete
        id="combo-box-demo"
        options={utilityCompanies}
        value={selectedUtilityCompany}
        onChange={handleChange}
        getOptionLabel={(option) => option.name}
        style={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Utility" variant="outlined" />}
    /> 
    )   
}
export default CompanySelect;