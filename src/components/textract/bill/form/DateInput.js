import { TextField } from "@material-ui/core";
import { useState, useContext } from "react";
import GPTBillContext from "../../../../contexts/GPTBillContext";
import TextractContext from "../../../../contexts/TextractContext";
function DateInput(props) {
    const {setSelectedTextractBill} = useContext(TextractContext)
    const {setGptBill, gptBill} = useContext(GPTBillContext)
    const [dateValue, setDateValue] = useState(props.textractBill.invoice_date ? props.textractBill.invoice_date.split("T")[0] : props.gptBill.invoice_date ?  props.gptBill.invoice_date.split("T")[0] : "")
    const handleChange = e => {
      console.log(props.gptBill)
      const changes = {[e.target.name]: e.target.value}
      console.log("New value", e.target.value)
      setGptBill(prevState => ({
        ...prevState,
        ...changes
      }))
      setDateValue(e.target.value)
      
    }
    return (
      <TextField
        disabled={props.disabled}
        name={props.name}
        type='date'
        value={dateValue}
        onChange={handleChange}
        InputLabelProps={{
          shrink: true,
        }}
      />
    );
  }
  
  export default DateInput;