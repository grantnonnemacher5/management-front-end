import {useContext} from "react"
import {Autocomplete, TextField} from "@material-ui/core"
import GPTBillContext from "../../../../contexts/GPTBillContext";
import TextractContext from "../../../../contexts/TextractContext";

const AccountSelect = ({isDisabled}) => {
    const {selectedAccount, accounts, setSelectedAccount} = useContext(TextractContext)
    const handleChange = (e, newValue) => {
        setSelectedAccount(accounts.find(ua => ua.id == newValue.id))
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
            renderInput={(params) => <TextField {...params} label="Account" variant="outlined" />}
        />  
    )   
}
export default AccountSelect;