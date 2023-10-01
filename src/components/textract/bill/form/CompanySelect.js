import {useContext} from "react"
import {Tooltip, Autocomplete, TextField, IconButton} from "@material-ui/core"
import TextractContext from "../../../../contexts/TextractContext";
import LaunchIcon from '@material-ui/icons/Launch';
import axiosAuth from "../../../../utils/axiosWithAuth";



const CompanySelect = ({isDisabled}) => {
    const {selectedUtilityCompany, utilityCompanies, setSelectedUtilityCompany, selectedTextractBill} = useContext(TextractContext)
    const handleChange = (e, newValue) => {
        axiosAuth().put(`/admin/textract_bills/${selectedTextractBill.id}`, {utility_company_id: newValue ? newValue.id : null})
            .then(console.log)
            .catch(console.error)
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
                            {selectedUtilityCompany && 
                              <Tooltip title="View Utility Company in EP" arrow>
                                <IconButton color='primary'>
                                    <LaunchIcon style={{ color: "#fb8c00", cursor: 'pointer' }} onClick={() => navigateToResource(selectedUtilityCompany)} />
                                </IconButton>
                              </Tooltip>
                            }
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