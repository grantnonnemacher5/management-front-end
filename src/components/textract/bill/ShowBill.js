import {Button, Link, Typography, Tabs, Tab} from "@material-ui/core"
import {useState, useContext} from "react";
import Launch from "@material-ui/icons/Launch";
import Queries from "./Queries";
import TextractContext from "../../../contexts/TextractContext";
import axiosAuth from "../../../utils/axiosWithAuth";
import { a11yProps } from "../../helpers/a11y";
import TabPanel from "../../request-emails/TabPanel";
import Forms from "./Forms";
import Tables from "./Tables";
import Expenses from "./Expenses"
import Expenses from "./GPTBill"
import SnackbarLoader from "../snackbar/SnackbarLoader";

export default function ShowBill(props) {
  // Get bills from api and list them
  const {deselectBill, textractBills, setTextractBills, selectedConfiguration, selectedTextractBill, setSelectedTextractBill, snackbar, setSnackbar} = useContext(TextractContext)
  const [subTabIndex, setSubTabIndex] = useState(0)

  const parseWithGPT = (selectedTextractBill) => {
    const body = {textract_bill_id: selectedTextractBill.id}
    setSnackbar({message: "Parsing with GPT...", severity: "info", loader: <SnackbarLoader />})
    axiosAuth().post(`/admin/openai/parse_tables`, body)
      .then(r => console.log(r))
      .catch(err => console.log(err))
  }

  const extractBill = (selectedTextractBill, config) => {
    setSnackbar({message: "Beginning extract...", severity: "info", loader: <SnackbarLoader />})
    axiosAuth().post(`/admin/textract_bills/${selectedTextractBill.id}/extract`, {s3Key: selectedTextractBill.s3_key, config})
    .then(r => {
      if (selectedTextractBill.id == r.data.id) {
        setSelectedTextractBill(r.data)
      }
      setSnackbar({message: `Extract of bill #${selectedTextractBill.id} completed successfully.`, severity: "success"})
    })
    .catch(e => setSnackbar({message: `Extract of bill #${selectedTextractBill.id} failed.`, severity: "error"}))
  }

  return (
    <div style={{textAlign: "center"}}>
      <Typography variant="h4">
        Textract Bill #{selectedTextractBill.id} &nbsp;
        <Link href={selectedTextractBill.download_url} target="_blank">View Bill <Launch /></Link>&nbsp;
        <Button variant="contained"  onClick={_ => extractBill(selectedTextractBill, selectedConfiguration)}>Extract Bill</Button>&nbsp;
        <Button variant="contained"  onClick={_ => parseWithGPT(selectedTextractBill)}>Parse with GPT ⚛</Button>&nbsp;
        <Button onClick={_ => deselectBill()}>Close X</Button>
      </Typography>
      <div style={{display: 'flex'}}>

        <Tabs   
            centered 
            indicatorColor="primary" 
            value={subTabIndex} 
            orientation="vertical"
            onChange={(e, val) => setSubTabIndex(val)}>
              <Tab label="Queries" {...a11yProps(0)} />
            <Tab label="Forms" {...a11yProps(1)} />
            <Tab label="Tables" {...a11yProps(2)} />
            <Tab label="Line Items" {...a11yProps(3)} />
            <Tab label="GPT Data" {...a11yProps(4)} />
        </Tabs>
        

        <TabPanel value={subTabIndex} index={0}>
          <Queries bill={selectedTextractBill} />
        </TabPanel>
        <TabPanel value={subTabIndex} index={1}>
          <Forms bill={selectedTextractBill} />
        </TabPanel>
        <TabPanel value={subTabIndex} index={2}>
          <Tables bill={selectedTextractBill} />
        </TabPanel>
        <TabPanel value={subTabIndex} index={3}>
          <Expenses bill={selectedTextractBill} />
        </TabPanel>
        <TabPanel value={subTabIndex} index={4}>
          <GPTBill bill={selectedTextractBill} />
        </TabPanel>
      </div>

      
    </div>
  )
}