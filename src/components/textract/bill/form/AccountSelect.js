import {useContext} from "react"
import {Autocomplete, TextField} from "@material-ui/core"
import GPTBillContext from "../../../../contexts/GPTBillContext";
import TextractContext from "../../../../contexts/TextractContext";
import LaunchIcon from "@material-ui/icons/Launch"

const AccountSelect = ({isDisabled}) => {
    const {selectedAccount, accounts, setSelectedAccount} = useContext(TextractContext)
    const handleChange = (e, newValue) => {
        setSelectedAccount(accounts.find(ua => ua.id == newValue.id))
    }

    const navigateToResource = account => {
        window.open(`${process.env.REACT_APP_EP_BASE_URL}/admin/utility_accounts/${account.id}/edit`)
    }

    return (
        <Autocomplete
            id="combo-box-demo"
            options={accounts}
            disabled={isDisabled}
            value={selectedAccount}
            onChange={handleChange}
            getOptionLabel={(option) => option.acct_num}
            style={{ width: 300 }}
            renderInput={(params) => (
                <TextField 
                    {...params}
                    label="Account"
                    variant="outlined"
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <>
                                {selectedAccount && <LaunchIcon style={{ color: "#fb8c00" , cursor: 'pointer' }} onClick={() => navigateToResource(selectedAccount)} />}
                                {params.InputProps.endAdornment}
                            </>
                        )
                    }}
                />
            )}
            // renderInput={(params) => <TextField {...params} label="Account" variant="outlined" />}
            
        />  
    )   
}
export default AccountSelect;