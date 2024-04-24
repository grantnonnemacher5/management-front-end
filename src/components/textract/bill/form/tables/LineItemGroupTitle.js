import { Paper,MenuItem, Select, TextField, Typography } from "@material-ui/core";
import InvoyageTooltip from "../../InvoyageTooltip";
import { useContext } from "react";
import TextractContext from "../../../../../contexts/TextractContext";
import GPTBillContext from "../../../../../contexts/GPTBillContext";


export default ({uam, group}) => {
  const {uams} = useContext(TextractContext)
  const {gptBill, setGptBill} = useContext(GPTBillContext)

  function handleChange(e) {
    
    const traitToEdit = e.target.name;

    setGptBill(prevState => {
      const newCharges = [...prevState.charges]
      const newUsages = [...prevState.usages]
    
      newUsages.forEach(li => {
        if (li.utility_account_meter_id == uam.id) {
          li[traitToEdit] = e.target.value
        }
      })
      newCharges.forEach(li => {
        if (li.utility_account_meter_id == uam.id) {
          li[traitToEdit] = e.target.value
        }
      })
      return {
        ...prevState,
        charges: newCharges,
        usages: newUsages
      }
    })
  }
  
  return uam 
  ? 
  <Paper elevation={5} style={{padding: 10, display: 'flex', alignItems: 'center'}}>
    <Typography style={{fontWeight: 'bold'}} align='left' variant='h5'>
      {uam.utility_company_name} - {uam.acct_num} - {uam.meter_num || uam.um_meter_num || "No Meter #"} - {uam.display_name} - {uam.association_type}
    </Typography> 
    <InvoyageTooltip title="Update start date for all entries on this UAM">
      <TextField 
        onChange={handleChange}
        type="date"
        name="start_date"
        label='Start Date'
        InputLabelProps={{
          shrink: true,
        }}
        />
    </InvoyageTooltip>
    <InvoyageTooltip title="Update all items on this UAM">
      <TextField 
        onChange={handleChange}
        type="date"
        name="end_date"
        label='End Date'
        InputLabelProps={{
          shrink: true,
        }}
      />
    </InvoyageTooltip>
    <Select
      onChange={handleChange}
      name='utility_account_meter_id'
      value={uam.id}
      >
      {uams.map(uam => <MenuItem value={uam.id}>
        {uam.meter_num || uam.um_meter_num} - {uam.display_name} {!!(uam.association_type == "STANDARD") && `(${uam.association_type})`} {!(uam.status == "Active") && `(${uam.status.toUpperCase()})`}
      </MenuItem>)}
    </Select>
  </Paper>
  : null
}