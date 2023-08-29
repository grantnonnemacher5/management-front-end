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

export default function GPTBill({bill}) {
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

  const handleSave = bill => {
    axiosAuth().post("/admin/openai/create_bill", {bill: gptBill})
    .then(console.log)
    .catch(console.error)
  }

  return (
    !!gptBill
      ? 
      <div>
        <GPTBillContext.Provider value={{setGptBill, uams, setUams, utilityCompanies, setUtilityCompanies, accounts, setAccounts, selectedAccount, setSelectedAccount, selectedUtilityCompany, setSelectedUtilityCompany}}>
        <Typography variant="h4">GPT Parsing</Typography>
        <GPTBillData textractBill={bill} gptBill={gptBill} />
        <TableContainer style={{marginTop: 10}} component={Paper} elevation={5}>
          <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
            <TableHead>
              <TableRow>
                <TableCell colSpan={10}>Charges (Total {gptBill.charges.reduce((a,c) => (a + +c.amount) || 0, 0).toFixed(2)})</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '100px' }}>Start Date</TableCell>
                <TableCell sx={{ width: '100px' }}>End Date</TableCell>
                <TableCell sx={{ width: '200px' }}>Description</TableCell>
                <TableCell sx={{ width: '100px' }}>Charge Type</TableCell>
                <TableCell align="center"  sx={{ width: '130px' }}>Amount</TableCell>
                <TableCell align="center"  sx={{ width: '100px' }}>Meter Number</TableCell>
                <TableCell align="center"  sx={{ width: '200px' }}>UAM</TableCell>
                <TableCell align="center"  sx={{ width: '200px' }}>Applicable?</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {gptBill.charges.map((c, idx) => (
                <TableRow
                  key={`charge-${idx}`}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell align="left">
                    <TextField
                      type="date"
                      name="start_date"
                      error={!c.start_date || new Date(c.start_date) >= new Date(c.end_date)}
                      value={c.start_date && c.start_date.split("T")[0]}
                      onChange={e => handleChargeChange(idx, e)}
                      />
                    {/* {getFormattedDateTZ(c.start_date)} */}
                  </TableCell>
                  <TableCell align="left">
                    <TextField
                      type="date"
                      name="end_date"
                      error={!c.end_date || new Date(c.start_date) >= new Date(c.end_date)}
                      value={c.end_date && c.end_date.split("T")[0]}
                      onChange={e => handleChargeChange(idx, e)}
                    />
                  </TableCell>
                  <TableCell align="left">{c.description}</TableCell>
                  <TableCell align="left">
                    <ChargeTypeSelect charge={c} liIndex={idx} setGptBill={setGptBill} />
                  </TableCell>
                  <TableCell align="center">
                    <TextField
                      style={{width: 200}}
                      type="number"
                      name="amount"
                      value={c.amount}
                      onChange={e => handleChargeChange(idx, e)}
                    />
                  </TableCell>
                  <TableCell align="center">{c.meter_num}</TableCell>
                  <TableCell align="center">
                    <UamSelect 
                      uams={uams}
                      li={c}
                      liType="charge" 
                      liIndex={idx} 
                      setGptBill={setGptBill}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <ApplicableCheckbox 
                      li={c}
                      liType="charge" 
                      liIndex={idx} 
                      setGptBill={setGptBill}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TableContainer style={{marginTop: 10}} component={Paper} elevation={5}>
            <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={10}>Usages</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ width: '100px' }}>Start Date</TableCell>
                  <TableCell sx={{ width: '100px' }}>End Date</TableCell>
                  <TableCell sx={{ width: '200px' }}>Description</TableCell>
                  <TableCell sx={{ width: '100px' }}>Usage Type</TableCell>
                  <TableCell align="center" sx={{ width: '100px' }}>Amount</TableCell>
                  <TableCell align="center" sx={{ width: '100px' }}>Meter Number</TableCell>
                  <TableCell align="center" sx={{ width: '40px' }}>Est?</TableCell>
                  <TableCell align="center" sx={{ width: '100px' }}>UAM</TableCell>
                  <TableCell align="center" sx={{ width: '100px' }}>Applicable?</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {gptBill.usages.map((u, idx) => 
                  <TableRow
                    key={`usage-${idx}`}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell align="left">
                      <TextField
                        type="date"
                        name="start_date"
                        value={u.start_date && u.start_date.split("T")[0]}
                        onChange={e => handleUsageChange(idx, e)}
                      />
                    </TableCell>
                    <TableCell align="left">
                      <TextField
                        type="date"
                        name="end_date"
                        defaultValue={u.end_date && u.end_date.split("T")[0]}
                        value={u.end_date && u.end_date.split("T")[0]}
                        onChange={e => handleUsageChange(idx, e)}
                      />
                    </TableCell>
                    <TableCell align="left">{u.description}</TableCell>
                    <TableCell align="left">
                      <UsageTypeSelect 
                        usage={u}
                        liIndex={idx}
                        setGptBill={setGptBill}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <div style={{display: 'flex', alignItems: 'center', justifyContent: "center"}}>

                        <TextField
                          style={{width: 200}}
                          type="number"
                          name="amount"
                          value={u.amount}
                          inputProps={{
                            style: {textAlign: "right"}
                          }}
                          onChange={e => handleUsageChange(idx, e)}
                        />
                        &nbsp;
                        {u.measurement_unit}
                      </div>
                    </TableCell>
                    <TableCell align="center">{u.meter_num}</TableCell>
                    <TableCell align="center">{u.estimated ? "✅" : ""}</TableCell>
                    <TableCell align="center">
                      <UamSelect 
                        uams={uams}
                        li={u}
                        liType="usage" 
                        liIndex={idx} 
                        setGptBill={setGptBill}
                      />
                    </TableCell>
                    <TableCell align="center">
                    <ApplicableCheckbox 
                      li={u}
                      liType="usage" 
                      liIndex={idx} 
                      setGptBill={setGptBill}
                    />
                  </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <div className='bill-creation-controls'>
            <Button className='control-button' variant="outlined">Skip</Button>
            
            <Button onClick={_ => handleSave(gptBill)} className='control-button' variant="contained">Save Bill</Button>
          </div>
        </GPTBillContext.Provider>
      </div>
      : <Typography variant="h4">{bill.tables && bill.tables.length 
        ? `Click "Parse with GPT" to analyze line items`
        : `You must extract tables to parse with GPT`
      }</Typography>
  )

}