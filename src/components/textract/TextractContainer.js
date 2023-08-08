import {useState, useEffect} from "react";
import {Button, Link, TextField, Snackbar, Alert} from "@material-ui/core"
import TabPanel from "../request-emails/TabPanel"
import Index from "./Index"
import ShowBill from "./bill/ShowBill"
import TextractContext from "../../contexts/TextractContext"
import TextractAppBar from "./TextractAppBar";
import Configuration from "./configuration/Configuration"
import axiosAuth from "../../utils/axiosWithAuth";
import "./Textract.scss";
export default function TextractContainer() {
  const CONFIGURATION_BASE = {
    name: "Loading...",
    queries: [],
    use_forms: false,
    use_tables: false,
    use_queries: true,
    use_expense: false
  }
  const [tabIndex, setTabIndex] = useState(0)
  const [textractBills, setTextractBills] = useState([])
  const [configurations, setConfigurations] = useState([])
  const [selectedTextractBill, setSelectedTextractBill] = useState(null)
  const [selectedConfiguration, setSelectedConfiguration] = useState(CONFIGURATION_BASE)
  const [selectedTextractBillId, setSelectedTextractBillId] = useState(null)
  const [snackbar, setSnackbar] = useState({
    message: "",
    severity: "success"
  })

  useEffect(_ => {
    axiosAuth().get("/admin/textract_configurations")
    .then(r => {
      setConfigurations(r.data.configurations)
      axiosAuth().get("/admin/textract_configurations/" + r.data.configurations[0].id).then(r => {
        setSelectedConfiguration(r.data.configuration)
      })
    }).catch(console.error)
  }, [])

  useEffect(_ => {
    if (!selectedTextractBillId) {
      setSelectedTextractBill(null)
      return
    }

    axiosAuth().get(`/admin/textract_bills/${selectedTextractBillId}`)
      .then(r => {
        console.log(r.data)
        setSelectedTextractBill(r.data)
      }).catch(console.error)

  }, [selectedTextractBillId])

  return (
    <TextractContext.Provider value={{CONFIGURATION_BASE, configurations, setConfigurations, tabIndex, setTabIndex, selectedConfiguration, setSelectedConfiguration, textractBills, setTextractBills, selectedTextractBill, setSelectedTextractBill, setSelectedTextractBillId, snackbar, setSnackbar}}>
      <>
        <TextractAppBar />
        <TabPanel value={tabIndex} index={0}>
          <Configuration />
        </TabPanel>
        <TabPanel value={tabIndex} index={1}>
          {
            !!selectedTextractBill 
            ? <ShowBill />
            : <Index />
          }
        </TabPanel>
          <Snackbar 
            anchorOrigin={{ vertical:"top", horizontal: "right" }}
            open={!!snackbar.message} 
            autoHideDuration={6000} 
            onClose={_ => setSnackbar({...snackbar, message: ""})}>
            <Alert onClose={_ => setSnackbar({...snackbar, message: ""})} severity={snackbar.severity}>
                {snackbar.message}
            </Alert>
        </Snackbar>
      </>
    </TextractContext.Provider>
    
  )
}