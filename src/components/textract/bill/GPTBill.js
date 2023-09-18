import {TextField, Typography, Button, Link, Table, TableRow, TableBody, TableContainer, TableHead, TableCell, Paper} from "@material-ui/core"
import axiosAuth from "../../../utils/axiosWithAuth"
import {useEffect, useState} from "react"
import {getFormattedDateTZ} from "../../helpers/date-helpers"
import GPTBillData from "./GPTBillData"
import DateInput from "./form/DateInput"
import GPTBillContext from "../../../contexts/GPTBillContext"
import ApplicableCheckbox from "./form/ApplicableCheckbox"
import ChargeTypeSelect from "./form/ChargeTypeSelect"
import UamSelect from "./form/UamSelect"
import UsageTypeSelect from "./form/UsageTypeSelect"
import BillControls from "./BillControls"
import LineItemTable from "./form/tables/LineItemTable"

export default function GPTBill({bill, setBill}) {
  const [gptBill, setGptBill] = useState(bill.gpt_bill)

  const [utilityCompanies, setUtilityCompanies] = useState([])
  const [accounts, setAccounts] = useState([])
  const [uams, setUams] = useState([])
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [selectedUtilityCompany, setSelectedUtilityCompany] = useState(null)

  useEffect(_ => {
    // get companies
    // fetch account
    setGptBill(bill.gpt_bill)
    axiosAuth().get(`/admin/utility_companies`)
    .then(r => {
      console.log(r)
      setUtilityCompanies(r.data)

      axiosAuth().get(`/admin/utility_companies/${bill.utility_company_id || r.data.utilityCompanies[0].id}/accounts`)
        .then(accounts => {
          setAccounts(accounts.data)
        })
        .catch(err => console.error(err.response))
    
    })
    .catch(err => console.error(err.response))
  },[bill])

  useEffect(_ => console.log(uams), [uams])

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
    console.log("gptBill", gptBill)
  },[gptBill])

  useEffect(_ => {
    if (bill.utility_company_id) {
      console.log(bill.utility_company_id)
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

  const handleReprocess = bill => {
    axiosAuth().post("/admin/openai/revert", {textract_bill_id: gptBill.textract_bill_id})
    .then(r => {
      console.log(r);
      r.data.success && setBill(prevState => ({...prevState, status: "GPT_PARSED"}))
    })
    .catch(console.error)
  }

  const handleSave = bill => {
    axiosAuth().post("/admin/openai/create_bill", {bill: gptBill})
    .then(r => {
      console.log(r)
      r.data.success && setBill(prevState => ({...prevState, status: "PROCESSED_MANUAL"}))
    })
    .catch(console.error)
  }

  return (
    !!gptBill
      ? 
      <div>
        <GPTBillContext.Provider value={{setGptBill, uams, setUams, utilityCompanies, setUtilityCompanies, accounts, setAccounts, selectedAccount, setSelectedAccount, selectedUtilityCompany, setSelectedUtilityCompany}}>
          <Typography variant="h4">GPT Parsing</Typography>
          <GPTBillData textractBill={bill} gptBill={gptBill} />
          <LineItemTable
            role="charges"
            lineItems={gptBill.charges}
            setGptBill={setGptBill}
            handleChange={handleChargeChange}
            uams={uams}
          />
          <LineItemTable
            role="usages"
            lineItems={gptBill.usages}
            setGptBill={setGptBill}
            handleChange={handleUsageChange}
            uams={uams}
          />

          <BillControls
            handleReprocess={handleReprocess}
            gptBill={gptBill}
            textractBill={bill}
            handleSave={handleSave}
          />
        </GPTBillContext.Provider>
      </div>
      : <Typography variant="h4">{bill.tables && bill.tables.length 
        ? `Click "Parse with GPT" to analyze line items`
        : `You must extract tables to parse with GPT`
      }</Typography>
  )

}