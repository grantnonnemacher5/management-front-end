import axiosAuth from "../../../utils/axiosWithAuth";
import { IconButton, Typography, TextField, FormControl, InputLabel, Select, MenuItem } from "@material-ui/core";
import { Add } from "@material-ui/icons";
import { useState, useContext } from "react";

export default function AuthorizationCreateAccountForm({ authorization, setAuthorization }) {
  const [accountNumber, setAccountNumber] = useState("")
  const [utilityCompanyId, setUtilityCompanyId] = useState(null)
  const [utilityCompanies, setUtilityCompanies] = useState([{id: 4, name: "Xcel Energy"}])
  const handleAdd = () => {
    const newAccount = {
      account_number: accountNumber,
      utility_company_id: utilityCompanyId
    };
    axiosAuth()
      .post(`/authorizations/${authorization.id}/accounts`, {
        authorization_id: authorization.id,
        newAccount,
      })
      .then((createResponse) => {
        
      })
      .catch((err) => console.log(err.response));
  };

  const handleChange = (e) => setAccountNumber(e.target.value);
  const handleUtilityCompanyChange = e => setUtilityCompanyId(e.target.value)

  return (
    <div>
      <Typography variant="h3">Create account</Typography>
      <TextField
        style={{ width: 500 }}
        value={accountNumber}
        onChange={handleChange}
        placeholder="Enter account number"
      />
      <FormControl style={{ width: 200 }}>
        <InputLabel>Utility Company</InputLabel>
        <Select
          value={utilityCompanyId}
          onChange={handleUtilityCompanyChange}
        >
          <MenuItem value="">
            <em>Select Utility Company</em>
          </MenuItem>
          {utilityCompanies.map((company) => (
            <MenuItem key={company.id} value={company.id}>
              {company.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <IconButton disabled={!accountNumber || !utilityCompanyId} color="primary">
        <Add onClick={handleAdd} />
      </IconButton>
    </div>
    
  );
}