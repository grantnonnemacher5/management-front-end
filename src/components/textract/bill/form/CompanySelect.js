import {useContext} from "react"
import {Select, MenuItem, Autocomplete, TextField} from "@material-ui/core"
import TextractContext from "../../../../contexts/TextractContext";
import LaunchIcon from '@material-ui/icons/Launch';


const CompanySelect = ({isDisabled}) => {
    const {selectedUtilityCompany, utilityCompanies, setSelectedUtilityCompany} = useContext(TextractContext)
    const handleChange = (e, newValue) => {
        setSelectedUtilityCompany(!newValue ? null : utilityCompanies.find(uc => uc.id == newValue.id))
    }
    const navigateToResource = (company) => {
        // Navigate to the selected resource; logic here
        console.log(`Navigating to ${company.name}`);
        window.open(`${process.env.REACT_APP_EP_BASE_URL}/admin/utility_companies/${company.id}/edit`)
    }
    return (
    <Autocomplete
        options={utilityCompanies}
        disabled={isDisabled}
        value={selectedUtilityCompany}
        onChange={handleChange}
        getOptionLabel={(option) => option.name}
        style={{ width: 300 }}
        // renderInput={(params) => <TextField {...params} label="Utility" variant="outlined" />}
        renderOption={(props, option) => (
            <div {...props}>
                {option.name}
            </div>
        )}
        renderInput={(params) => (
            <TextField 
                {...params}
                label="Utility"
                variant="outlined"
                InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                        <>
                            {selectedUtilityCompany && <LaunchIcon style={{ color: "#fb8c00", cursor: 'pointer' }} onClick={() => navigateToResource(selectedUtilityCompany)} />}
                            {params.InputProps.endAdornment}
                        </>
                    )
                }}
            />
        )}
    /> 
    )   
}
export default CompanySelect;