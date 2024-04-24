import {Typography, Switch, FormControlLabel, Box} from "@material-ui/core"
export default ({showSavedBill, setShowSavedBill}) => 
<Box display="flex" alignItems="center">
  <Typography variant="body1" style={{ marginRight: 8 }}>
    GPT Parsing
  </Typography>

  <FormControlLabel
    control={
      <Switch
      name="show_saved"
      checked={showSavedBill}
      onChange={() => setShowSavedBill(prev => !prev)}
      />
    }
    label={<Typography variant="body1">EP Bill</Typography>}
    labelPlacement="end"
    style={{ marginRight: 0 }} 
    />
</Box>

