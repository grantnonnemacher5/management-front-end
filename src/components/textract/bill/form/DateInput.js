import { TextField } from "@material-ui/core";
import { useContext } from "react";
import GPTBillContext from "../../../../contexts/GPTBillContext";
function DateInput(props) {
    const {setGptBill} = useContext(GPTBillContext)
    const handleChange = e => {
      setGptBill(prevState => ({
        ...prevState,
        [e.target.name]: e.target.value
      }))
    }
    return (
      <TextField
        disabled={props.disabled}
        name={props.name}
        type='date'
        onChange={handleChange}
        value={props.textractBill.invoice_date ? props.textractBill.invoice_date.split("T")[0] : (props.gptBill.invoice_date && props.gptBill.invoice_date.split("T")[0])}
        InputLabelProps={{
          shrink: true,
        }}
      />
    );
  }
  
  export default DateInput;