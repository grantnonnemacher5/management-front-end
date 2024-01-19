import {Typography, Alert} from "@material-ui/core"
import axiosAuth from "../../../utils/axiosWithAuth"
import {useEffect, useState, useContext} from "react"
import {useHistory} from 'react-router-dom'
import GPTBillData from "./GPTBillData"
import GPTBillContext from "../../../contexts/GPTBillContext"
import BillControls from "./BillControls"
import LineItemTable from "./form/tables/LineItemTable"
import TextractContext from "../../../contexts/TextractContext"
import ErrorMessages from "./form/ErrorMessages"
import SnackbarLoader from "../snackbar/SnackbarLoader"
import GPTResponse from "./form/GPTResponse"

export default function GPTBill({bill, setBill}) {
  const {uams, setUams, setSnackbar, selectedTextractBill, setSelectedTextractBill} = useContext(TextractContext)
  const history = useHistory()
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(false)
  const [gptBill, setGptBill] = useState(bill.gpt_bill)
  const [utilityCompanies, setUtilityCompanies] = useState([])
  const [accounts, setAccounts] = useState([])
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [selectedUtilityCompany, setSelectedUtilityCompany] = useState(null)
  useEffect(_ => {
    setGptBill(bill.gpt_bill)
    axiosAuth().get(`/admin/utility_companies`)
    .then(r => {
      setErrors([])
      setUtilityCompanies(r.data)

      axiosAuth().get(`/admin/utility_companies/${bill.utility_company_id || r.data.utilityCompanies[0].id}/accounts`)
        .then(accounts => {
          setAccounts(accounts.data)
        })
        .catch(err => console.error(err.response))
    
    })
    .catch(err => console.error(err.response))
  },[bill])
  
  useEffect(_ => {
    if (!selectedUtilityCompany) {
      setAccounts([])
      return
    }
    axiosAuth().get(`/admin/utility_companies/${selectedUtilityCompany.id}/accounts`)
        .then(accounts => {
          setAccounts(accounts.data)
        })
        .catch(err => console.error(err.response))
  },[selectedUtilityCompany])

  useEffect(_ => {
    if (bill.utility_company_id) {
      setSelectedUtilityCompany(utilityCompanies.find(uc => uc.id == bill.utility_company_id) || utilityCompanies[0])
    }
    setSelectedAccount(accounts.find(a => a.id == bill.utility_account_id) || accounts[0])
  }, [accounts])

  useEffect(_ => {
    if (selectedAccount && selectedUtilityCompany) {
      axiosAuth().get(`/admin/utility_companies/${selectedUtilityCompany.id}/accounts/${selectedAccount.id}/uams`)
        .then(r => setUams(r.data || []))
        .catch(console.error)
    } 
  }, [selectedAccount, selectedUtilityCompany])

  const handleChargeChange = (index, event) => {
    const { name, value } = event.target;
    setGptBill(prevState => {
      const newCharges = [...prevState.charges];
      newCharges[index][name] = value;
      return { ...prevState, charges: newCharges };
    });
  };
  const handleUsageChange = (index, event) => {
    const { name, value } = event.target;
    setGptBill(prevState => {
      const newUsages = [...prevState.usages];
      newUsages[index][name] = value;
      return { ...prevState, usages: newUsages };
    });
  };

  const handleReprocess = tb => {
    setLoading(true)
    axiosAuth().post("/admin/openai/revert", {textract_bill_id: tb.id})
    .then(r => {
      setLoading(false)
      console.log(r);
      if (r.data.success) {
        setBill(prevState => ({...prevState, status: "GPT_PARSED"}))
        axiosAuth().get(`/admin/textract_bills/${ tb.id}`)
        .then(r => {
          setSnackbar({message: `Saved Invoyage #${bill.id}`, severity: "success",  loader: null })
          setSelectedTextractBill(r.data)
        })
      }
      setSnackbar({message: `Reverted Invoyage #${bill.id}`, severity: "info",  loader: null })
    })
    .catch(e => {
      setSnackbar({message: `Failed to revert Invoyage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
    })
  }
  
  const handleSkip = (tb) => {
    setLoading(true)
    axiosAuth().post("/admin/openai/skip", {textract_bill_id: tb.id})
    .then(r => {
      setLoading(false)
      console.log(r);
      r.data.success && setBill(prevState => ({...prevState, status: "PROCESSED_FORCE"}))
      setSnackbar({message: `Skipped Invoyage #${bill.id}`, severity: "info",  loader: null })
      history.push(`/invoyage/${tb.queue.next || tb.queue.prev || ""}`)
    })
    .catch(e => {
      setSnackbar({message: `Could not skip Invoyage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
    })
  }

  const handleSave = (b, tb) => {
    setLoading(true)
    setErrors([])
    console.log("Bill from handleSave", b)
    setSnackbar({message: `Saving #${bill.id}...`, severity: "info",  loader: <SnackbarLoader /> })
    axiosAuth().post("/admin/openai/create_bill", {bill: b})
    .then(r => {
      console.log(r)
      setLoading(false)
      if (r.data.errors) {
        setErrors(r.data.errors)
        setSnackbar({message: `Could not save Invoyage #${bill.id}`, severity: "error",  loader: null })
      } else if (r.data.success) {
        setBill(prevState => ({...prevState, status: "PROCESSED_MANUAL"}))
        axiosAuth().get(`/admin/textract_bills/${b.textract_bill_id}`)
        .then(r => {
          setSnackbar({message: `Saved Invoyage #${bill.id}`, severity: "success",  loader: null })
          setSelectedTextractBill(r.data)
          history.push(`/invoyage/${tb.queue.next || tb.queue.prev || ""}`)
          
        })
          
      }
    })
    .catch(e => {
      setSnackbar({message: `Could not save Invoyage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
      console.log("ERROR")
      console.log(e.response)
    })
  }

  const handleNewLineItem = lineItemType => {
    const typeKey = `utility_${lineItemType.replace(/s$/,"")}_type_id` 
    setGptBill(prevState => ({
      ...prevState,
      [lineItemType]: [...prevState[lineItemType], {start_date: gptBill.start_date, end_date: gptBill.end_date, amount: 0, [typeKey]: null, applicable: true}]
    }))
  }
  const lineItemIsValid = li => (!li.applicable || (li.applicable && (li.utility_charge_type_id || li.utility_usage_type_id)))
  && li.utility_charge_type_id != "blank"
  && li.utility_usage_type_id != "blank"
  && li.start_date && li.end_date
  && new Date(li.start_date) <= new Date(li.end_date)

  const billIsValid = gptBill => {
    const isValid = !!(gptBill.charges.every(c => lineItemIsValid(c)) &&
    gptBill.usages.every(u => lineItemIsValid(u)) &&
    gptBill.invoice_date)
    return isValid 
  }
  

  return (
    !!gptBill
      ? 
      <div>
        <GPTBillContext.Provider value={{lineItemIsValid, billIsValid, handleNewLineItem, setGptBill, uams, setUams, utilityCompanies, setUtilityCompanies, accounts, setAccounts, selectedAccount, setSelectedAccount, selectedUtilityCompany, setSelectedUtilityCompany}}>
          { bill.status == "ERROR" && <Alert severity="error">
              Last Automation Error: {selectedTextractBill.last_error_cause}
          </Alert>}
          <GPTBillData isDisabled={bill.status.includes("PROCESSED_")} textractBill={bill} gptBill={gptBill} />
          <LineItemTable
            isDisabled={bill.status.includes("PROCESSED_")}
            role="charges"
            lineItems={gptBill.charges}
            setGptBill={setGptBill}
            handleChange={handleChargeChange}
            uams={uams}
            handleNewLineItem={handleNewLineItem}
          />
          <LineItemTable
            isDisabled={bill.status.includes("PROCESSED_")}
            role="usages"
            lineItems={gptBill.usages}
            setGptBill={setGptBill}
            handleChange={handleUsageChange}
            uams={uams}
            handleNewLineItem={handleNewLineItem}
          />
          <ErrorMessages errors={errors} />
          <GPTResponse response={gptBill.response} confidence={gptBill.confidence} />
          <BillControls
            loading={loading}
            handleReprocess={handleReprocess}
            gptBill={gptBill}
            billIsValid={billIsValid}
            textractBill={bill}
            handleSave={handleSave}
            handleSkip={handleSkip}
          />
        </GPTBillContext.Provider>
      </div>
      : <>
        <Typography variant="h4">
          {bill.tables && bill.tables.length 
            ? `Click "Parse with GPT" to analyze line items`
            : `You must extract tables to parse with GPT`
          }
        </Typography>
        <BillControls
            loading={loading}
            handleReprocess={handleReprocess}
            textractBill={bill}
            handleSave={handleSave}
            handleSkip={handleSkip}
            onlySkip={true}
          />
      </>
  )

}