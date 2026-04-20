import {Typography, Alert, Button} from "@material-ui/core"
import axiosAuth from "../../../utils/axiosWithAuth"
import {useEffect, useState, useContext, useRef, useCallback, useMemo } from "react"
import {useHistory} from 'react-router-dom'
import GPTBillData from "./GPTBillData"
import GPTBillContext from "../../../contexts/GPTBillContext"
import BillControls from "./BillControls"
import LineItemTable from "./form/tables/LineItemTable"
import TextractContext from "../../../contexts/TextractContext"
import ErrorMessages from "./form/ErrorMessages"
import SnackbarLoader from "../snackbar/SnackbarLoader"
import GPTResponse from "./form/GPTResponse"
import UamNotesModal from "../../request-emails/UamNotesModal"
import { buildLineItemGroups, buildGptBillFromUtilityBill } from "./form/formatters/bill-formatters"
import LineItemGroup from "./form/tables/LineItemGroup"
import ServerErrors from "./ServerErrors"
import { debounce } from 'lodash';
import ViewBillSwitch from "./ViewBillSwitch"
import axios from 'axios'; 
import { useUser } from "../../../contexts/UserContext"
import ReasoningAccordion from "./ReasoningAccordion"

const getBaseGptBill = tb => ({
  start_date: null,
  end_date: null,
  charges: [],
  usages: [],
  meters: [],
  id: 0,
  start_date: null,
  end_date: null,
  textract_bill_id: tb.id,
  response: "",
  archived: false,
  total_cost: null,
  invoice_date: tb.invoice_date,
  acct_num: tb.acct_num,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
})

export default function GPTBill({bill, setBill}) {
  const {uams, setUams, setSnackbar, selectedTextractBill, setSelectedTextractBill} = useContext(TextractContext)
  const history = useHistory()
  const {user} = useUser();
  const [selectedUam, setSelectedUam] = useState(null)
  // NOTE(perf): lineItemGroups used to be state + effect; now it's a useMemo below.
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(false)
  const [gptBill, setGptBill] = useState(bill.gpt_bill)
  const [utilityCompanies, setUtilityCompanies] = useState([])
  const [accounts, setAccounts] = useState([])
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [selectedUtilityCompany, setSelectedUtilityCompany] = useState(null)
  const [timeoutDone, setTimeoutDone] = useState(false)
  const [loadDelayOn, setLoadDelayOn] = useState(true)
  const [serverErrors, setServerErrors] = useState(null)
  // NOTE(perf): savedBillLineItemGroups is now a useMemo below.
  const [savedBillAsGptBill, setSavedBillAsGptBill] = useState(null)
  const [showSavedBill, setShowSavedBill] = useState(false)
  const [processingNotes, setProcessingNotes] = useState([])
  const activeRequest = useRef(null); // Per-component request tracker

  const previousGptBillId = useRef();

  useEffect(_ =>  {
    if (uams && uams.length) {
      setProcessingNotes(
        uams.flatMap(uam => uam.notes).filter(
          note => /\[processing\]/i.test(note.content)
        ) 
      )
    } else {
      setProcessingNotes([])
    }
  }, [uams])

  useEffect(_ => {
    if (bill.gpt_bill) {
      if (previousGptBillId.current !== bill.gpt_bill.id) {
        setTimeoutDone(false);
        setLoadDelayOn(true);
        previousGptBillId.current = bill.gpt_bill.id;
        
      }
      setGptBill(bill.gpt_bill)
      console.log(bill.gpt_bill)
    } else {
      setGptBill(getBaseGptBill(bill))

    }
    // NOTE(perf): no longer need to manually clear lineItemGroups; useMemo recomputes
    setTimeout(_ => setTimeoutDone(true), 700)
    setTimeout(_ => setLoadDelayOn(false), 300)
  },[bill])

  const fetchValidations = useCallback(async (gptBill) => {
    const lineItems = [...gptBill.charges, ...gptBill.usages];
    if (!gptBill || !lineItems.length || !lineItems.every(li => li.utility_account_meter_id)) {
      return;
    }

    console.log('Fetching validations at', Date.now(), 'gptBill:', JSON.stringify(gptBill));
    try {
      // Cancel any ongoing request for this component
      if (activeRequest.current) {
        activeRequest.current.cancel('Canceled due to new request');
      }

      const source = axios.CancelToken.source();
      const axiosInstance = axiosAuth();
      activeRequest.current = axiosInstance.post(
        `/${user.admin ? "admin/openai" : "documents"}/get_validation_errors`,
        { bill: gptBill },
        { cancelToken: source.token }
      );

      const response = await activeRequest.current;
      activeRequest.current = null;
      setServerErrors(response.data);
    } catch (error) {
      activeRequest.current = null;
      if (!axios.isCancel(error)) {
        setServerErrors(null);
        console.log("validation errors error", error);
      } else {
        console.log("Request canceled:", error.message);
      }
    }
  }, [user]); 

  const debouncedFetchValidations = useMemo(
    () => debounce(fetchValidations, 1500, { leading: false, trailing: true }),
    [fetchValidations]
  );

  useEffect(() => {
    if (gptBill && !bill.processed) {
      debouncedFetchValidations(gptBill);
    }
    return () => {
      debouncedFetchValidations.cancel(); // Cancel debounce timer on unmount
    };
  }, [gptBill, bill, debouncedFetchValidations]);

  // NOTE(perf): lineItemGroups is now derived directly via useMemo.
  // During loadDelayOn we return [] so the UI stays in the "transition" branch
  // (same behavior as the previous effect which only populated once loadDelayOn was false).
  const lineItemGroups = useMemo(
    () => (!gptBill || loadDelayOn) ? [] : buildLineItemGroups(gptBill, uams || []),
    [gptBill, uams, loadDelayOn]
  )

  // NOTE(perf): savedBillAsGptBill is memoized from selectedTextractBill.
  useEffect(_ => {
    if (selectedTextractBill.ep_bill) {
      setShowSavedBill(true)
    } else {
      setShowSavedBill(false)
    }
  }, [selectedTextractBill])

  const memoSavedBillAsGptBill = useMemo(
    () => buildGptBillFromUtilityBill(selectedTextractBill),
    [selectedTextractBill]
  )
  // Keep setSavedBillAsGptBill state in sync (it's passed as setGptBill to the saved LineItemGroup tree).
  useEffect(() => {
    setSavedBillAsGptBill(memoSavedBillAsGptBill)
  }, [memoSavedBillAsGptBill])

  const savedBillLineItemGroups = useMemo(
    () => memoSavedBillAsGptBill
      ? buildLineItemGroups(memoSavedBillAsGptBill, uams || [])
      : [],
    [memoSavedBillAsGptBill, uams]
  )

  // NOTE(bugfix): groups whose utility_account_meter didn't resolve against
  // `uams` (e.g. because uams is briefly stale after a bill swap, or the
  // BillNav fetch chain hasn't completed yet) are hidden inside LineItemGroup
  // via `display: 'none'`. If *all* groups are unresolved the UI would go
  // fully blank. Filter to "renderable" groups here so the grouped branch
  // only activates if at least one group can actually show.
  const renderableLineItemGroups = useMemo(
    () => lineItemGroups.filter(lig => lig.utility_account_meter),
    [lineItemGroups]
  )
  const renderableSavedBillLineItemGroups = useMemo(
    () => savedBillLineItemGroups.filter(lig => lig.utility_account_meter),
    [savedBillLineItemGroups]
  )

  // NOTE(bugfix): signal for "this bill expects grouped rendering but uams
  // aren't ready yet". Used to show a loading state instead of the bare
  // LineItemTable fallback, which doesn't render a useful UAM binding
  // (UamSelect has no options, etc).
  const hasUamBoundLineItems = useMemo(() => {
    if (!gptBill) return false
    const charges = gptBill.charges || []
    const usages = gptBill.usages || []
    return charges.some(c => c.utility_account_meter_id)
        || usages.some(u => u.utility_account_meter_id)
  }, [gptBill])
  const uamsAreLoading = hasUamBoundLineItems && !renderableLineItemGroups.length

  // NOTE(perf): handlers wrapped in useCallback so descendants with React.memo
  // actually short-circuit when only unrelated state changes.
  const handleChargeChange = useCallback((li, event) => {
    const { name, value } = event.target;
    setGptBill(prevState => {
      const newCharges = [...prevState.charges];
      const index = newCharges.findIndex(u => u.id == li.id)
      newCharges[index][name] = value;
      return { ...prevState, charges: newCharges };
    });
  }, []);
  const handleUsageChange = useCallback((li, event) => {
    const { name, value } = event.target;
    setGptBill(prevState => {
      const newUsages = [...prevState.usages];
      const index = newUsages.findIndex(u => u.id == li.id)
      newUsages[index][name] = value;
      return { ...prevState, usages: newUsages };
    });
  }, []);

  const handleReprocess = tb => {
    setLoading(true)
    axiosAuth().post(`/${user.admin ? "admin/openai" : "documents"}/revert`, {textract_bill_id: tb.id})
    .then(r => {
      setLoading(false)
      console.log(r);
      if (r.data.success) {
        setSnackbar({message: `Reverted Invoiage #${bill.id}`, severity: "info",  loader: null })
        setBill(prevState => ({...prevState, status: "GPT_PARSED"}))
        axiosAuth().get(`/${user.admin ? "admin/textract_bills" : "documents"}/${tb.id}`)
        .then(r => {
          setSelectedTextractBill(r.data)
        })
      }
    })
    .catch(e => {
      setSnackbar({message: `Failed to revert Invoiage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
    })
  }
  
  const handleSkip = (tb) => {
    setLoading(true)
    axiosAuth().post(`/${user.admin ? "admin/openai" : "documents"}/skip`, {textract_bill_id: tb.id})
    .then(r => {
      setLoading(false)
      console.log(r);
      r.data.success && setBill(prevState => ({...prevState, status: "PROCESSED_FORCE"}))
      setSnackbar({message: `Skipped Invoiage #${bill.id}`, severity: "info",  loader: null })
      history.push(`/${process.env.REACT_APP_MODE != "invoiage" ? "invoiage" : "documents"}/${tb.queue.next || tb.queue.prev || ""}`)
    })
    .catch(e => {
      setSnackbar({message: `Could not skip Invoiage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
    })
  }

  const handleSave = (b, tb) => {
    setLoading(true)
    setErrors([])
    console.log("Bill from handleSave", b)
    setSnackbar({message: `Saving #${bill.id}...`, severity: "info",  loader: <SnackbarLoader /> })
    axiosAuth().post(`/${user.admin ? "admin/openai" : "documents"}/create_bill`, {bill: b})
    .then(r => {
      console.log(r)
      setLoading(false)
      if (r.data.errors) {
        setErrors(r.data.errors)
        setSnackbar({message: `Could not save Invoiage #${bill.id}`, severity: "error",  loader: null })
      } else if (r.data.success) {
        setBill(prevState => ({...prevState, status: "PROCESSED_MANUAL"}))
        axiosAuth().get(`/${user.admin ? "admin/textract_bills" : "documents"}/${b.textract_bill_id}`)
        .then(r => {
          setSnackbar({message: `Saved Invoiage #${bill.id}`, severity: "success",  loader: null })
          setSelectedTextractBill(r.data)
          history.push(`/${process.env.REACT_APP_MODE != "invoiage" ? "invoiage" : "documents"}/${tb.queue.next || tb.queue.prev || ""}`)
          
        })
          
      }
    })
    .catch(e => {
      setSnackbar({message: `Could not save Invoiage #${bill.id}`, severity: "error",  loader: null })
      setLoading(false)
      console.log("ERROR")
      console.log(e.response)
    })
  }

  const handleUpdate = b => {
    axiosAuth().put(`/admin/extracted_bills/${gptBill.id}`, {gptBill})
    .then(r =>{
        console.log(r)
        if (r.data.success) {
          setGptBill(prevState => ({
            ...prevState,
            id: r.data.savedBill.id
          }))
        }
      })
    .catch(err => console.log(err))
  }

  const handleNewLineItem = useCallback((lineItemType, uamId=null) => {
    const typeKey = `utility_${lineItemType.replace(/s$/,"")}_type_id`
    setGptBill(prevState => ({
      ...prevState,
      [lineItemType]: [...prevState[lineItemType], {start_date: prevState.start_date, end_date: prevState.end_date, amount: 0, [typeKey]: null, applicable: true, utility_account_meter_id: uamId, id: Date.now()}]
    }))
  }, [])
  // NOTE(perf): lineItemIsValid and billIsValid are pure; useCallback with []
  // gives them a stable identity across renders so context consumers don't churn.
  const lineItemIsValid = useCallback(li => (!li.applicable || (li.applicable && (li.utility_charge_type_id || li.utility_usage_type_id)))
    && li.utility_charge_type_id != "blank"
    && li.utility_usage_type_id != "blank"
    && li.start_date && li.end_date
    && new Date(li.start_date) <= new Date(li.end_date), [])

  const billIsValid = useCallback(gptBill => {
    const isValid = !!(gptBill.charges.filter(c => c.applicable).every(c => lineItemIsValid(c)) &&
    gptBill.usages.filter(u => u.applicable).every(u => lineItemIsValid(u)) &&
    gptBill.invoice_date)
    return isValid
  }, [lineItemIsValid])

  // NOTE(perf): memoized context value. Prior version built a new object every
  // render which forced every GPTBillContext consumer to re-render on every
  // parent render. Now it's stable when its dependencies haven't changed.
  const gptBillContextValue = useMemo(() => ({
    processingNotes, showSavedBill, savedBillLineItemGroups,
    gptBill, setGptBill,
    serverErrors, setServerErrors,
    setSelectedUam,
    lineItemIsValid, billIsValid, handleNewLineItem,
    uams, setUams,
    utilityCompanies, setUtilityCompanies,
    accounts, setAccounts,
    selectedAccount, setSelectedAccount,
    selectedUtilityCompany, setSelectedUtilityCompany,
  }), [
    processingNotes, showSavedBill, savedBillLineItemGroups,
    gptBill,
    serverErrors,
    lineItemIsValid, billIsValid, handleNewLineItem,
    uams,
    utilityCompanies,
    accounts,
    selectedAccount,
    selectedUtilityCompany,
  ])

  return (
    !!gptBill
      ?
      <div>
        <GPTBillContext.Provider value={gptBillContextValue}>
          {
          !!bill.ep_bill &&     
            <ViewBillSwitch 
              showSavedBill={showSavedBill}
              setShowSavedBill={setShowSavedBill}
            />
          }
          {!bill.gpt_bill && <Typography variant="h4">
            {bill.tables
              ? `Click "Parse with AI" to analyze line items`
              : `You must extract tables to parse with AI`
            }
          </Typography>}
          { false && !!processingNotes.length && 
            processingNotes.map(note => 
            <Alert severity="info">
              {note.content}
            </Alert>)
          }

          { bill.status == "ERROR" && 
            <Alert severity="error">
                Last Automation Error: {selectedTextractBill.last_error_cause}
            </Alert>
          }
          
          <GPTBillData isDisabled={bill.status.includes("PROCESSED_")} textractBill={bill} gptBill={gptBill} setGptBill={setGptBill} />
          <div style={{opacity: timeoutDone ? 1 : 0, transition: '.3s', transform: `translateX(${timeoutDone ? 0 : '-20px'})`}}>



            {uams.length && renderableLineItemGroups.length ?
            <>
              <div class='gpt-bill-container' style={{display: showSavedBill ? "none" : "block"}}>
                {renderableLineItemGroups.map(
                  (lig, idx) =>
                  <LineItemGroup
                  idx={idx}
                  key={`${bill.id}-line-item-group-${lig.utility_account_meter.id}`}
                  group={lig}
                  handleChargeChange={handleChargeChange}
                  handleUsageChange={handleUsageChange}
                  gptBill={gptBill}
                  setGptBill={setGptBill}
                  uam={lig.utility_account_meter}
                  uams={uams}
                  bill={bill}
                  handleNewLineItem={handleNewLineItem}
                  />
                )}
              </div>
              <div class='ep-bill-container' style={{display: showSavedBill ? "block" : "none"}}>
                {!!bill && !!bill.ep_bill && renderableSavedBillLineItemGroups.map(
                  (lig, idx) =>
                    <LineItemGroup
                      idx={idx}
                      key={`${bill.id}-saved-line-item-group-${lig.utility_account_meter.id}`}
                      group={lig}
                      handleChargeChange={handleChargeChange}
                      handleUsageChange={handleUsageChange}
                      gptBill={savedBillAsGptBill}
                      setGptBill={setSavedBillAsGptBill}
                      disabled={true}
                      uam={lig.utility_account_meter}
                      uams={uams}
                      bill={bill}
                      handleNewLineItem={handleNewLineItem}
                    />
                )} 
              </div>
            </>
            : uamsAreLoading
            ? <div style={{padding: '64px 16px', textAlign: 'center'}}>
                <Typography variant="body1" color="textSecondary">
                  Loading meters for this bill…
                </Typography>
              </div>
            : <>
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
            </>}
            <GPTResponse response={gptBill.response} confidence={gptBill.confidence} />
            <ReasoningAccordion reasoning={bill.reasoning} />
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start'}}>
            {serverErrors && <ServerErrors />}
            <BillControls
              loading={loading}
              handleReprocess={handleReprocess}
              gptBill={gptBill}
              billIsValid={billIsValid}
              textractBill={bill}
              handleSave={handleSave}
              handleSkip={handleSkip}
              handleUpdate={handleUpdate}
            />
          </div>
          <ErrorMessages errors={errors} />
          <UamNotesModal 
              request={selectedUam}
              openModal={!!selectedUam}
              handleClose={ _ => setSelectedUam(null) }
          />
        </GPTBillContext.Provider>
      </div>
      : <>
        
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