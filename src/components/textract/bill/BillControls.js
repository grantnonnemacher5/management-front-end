import {Button} from "@material-ui/core"

export default ({handleSave, gptBill, textractBill, handleReprocess}) => {
  console.log("textractBill", textractBill)
  return (
  <div className='bill-creation-controls'>
    
    {!!textractBill.status && !textractBill.status.includes("PROCESSED")
    ? <>
        <Button className='control-button' variant="outlined">Skip</Button>
        <Button onClick={_ => handleSave(gptBill)} className='control-button' variant="contained">Save Bill</Button>
      </>
    : <Button onClick={_ => handleReprocess(gptBill)} className="control-button reprocess-button" variant="outlined">Reprocess</Button>}
  </div>
  )
}