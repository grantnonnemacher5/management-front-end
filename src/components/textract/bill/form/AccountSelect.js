import {useContext} from "react"
import {Autocomplete, TextField} from "@material-ui/core"
import GPTBillContext from "../../../../contexts/GPTBillContext";

const AccountSelect = () => {
    const {selectedAccount, accounts, setSelectedAccount} = useContext(GPTBillContext)
    const handleChange = (e, newValue) => {
        setSelectedAccount(accounts.find(ua => ua.id == newValue.id))
    }

    return (
        <Autocomplete
            id="combo-box-demo"
            options={accounts}
            value={selectedAccount}
            onChange={handleChange}
            getOptionLabel={(option) => option.acct_num}
            style={{ width: 300 }}
            renderInput={(params) => <TextField {...params} label="Account" variant="outlined" />}
        />  
    )   
}
export default AccountSelect;