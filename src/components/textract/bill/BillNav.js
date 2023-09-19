import {Button, Link, Typography} from "@material-ui/core"
import Launch from "@material-ui/icons/Launch";
import InvoyageStatus from "./InvoyageStatus";
import {Link as RouterLink} from "react-router-dom"
import { ArrowBackOutlined, ArrowForwardOutlined } from "@material-ui/icons";

export default ({id, textractBills, selectedTextractBill,parseWithGPT, deselectBill,extractBill,selectedConfiguration}) => {

  return (
    
    <div className="bill-nav">
      <div className='nav-controls'>
        {<RouterLink className='nav-link' to={!!selectedTextractBill.queue.prev ? `/invoyage/${selectedTextractBill.queue.prev}` : "#"}><Button disabled={!selectedTextractBill.queue.prev}><ArrowBackOutlined />&nbsp;Prev</Button></RouterLink>}
        {<RouterLink className='nav-link'to={!!selectedTextractBill.queue.next ? `/invoyage/${selectedTextractBill.queue.next}` : "#"}><Button disabled={!selectedTextractBill.queue.next}>Next <ArrowForwardOutlined /></Button></RouterLink>}
      </div>
      <div className='textract-bill-header'>
        <Typography style={{display: 'inline-block'}} variant="h4"> Invoyage #{selectedTextractBill.id} </Typography>
        <InvoyageStatus status={selectedTextractBill.status} />
        <Button variant="contained"  onClick={_ => extractBill(selectedTextractBill, selectedConfiguration)}>Extract Bill</Button>&nbsp;
        {!!selectedTextractBill.tables && selectedTextractBill.tables.length  && !selectedTextractBill.gpt_bill && <Button variant="contained"  onClick={_ => parseWithGPT(selectedTextractBill)}>Parse with GPT ⚛</Button>}&nbsp;
        <Link href={selectedTextractBill.download_url} target="_blank"><Button>View Bill&nbsp; <Launch /></Button></Link>&nbsp;
      </div>
      <div>
        <Button variant='outlined' onClick={_ => deselectBill()}>Close X</Button>
      </div>
    </div>
  ) 
  }