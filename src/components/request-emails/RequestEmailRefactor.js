import {useState, useEffect} from "react";
import "./RequestEmail.scss";
import axiosAuth from "../../utils/axiosWithAuth";
import RequestListGrid from "./RequestListGrid";
import {TextField, Button, AppBar, Tabs, Tab} from "@material-ui/core"
import TabPanel from "./TabPanel"
import {a11yProps} from "../helpers/a11y"
import RequestListContext from "../../contexts/RequestListContext";

// TODO: refactor to mui DataGrid



export default function RequestEmail() {
    const [templates, setTemplates] = useState([])
    const [selectedTemplate, setSelectedTemplate] = useState("")
    const [templateText, setTemplateText] = useState("")
    const [requestList, setRequestList] = useState([])
    const [fullRequestList, setFullRequestList] = useState([])
    const [showCompleted, setShowCompleted] = useState(false)
    const [dateVisible, setDateVisible] = useState([])
    const [tabIndex, setTabIndex] = useState(0)
    const [sentReceivedList, setSentReceivedList] = useState([])
    const [followUpList, setFollowUpList] = useState([])

    useEffect(_ => {
        axiosAuth().get("/request_emails/templates")
        .then(r => setTemplates(r.data.templates))
        .catch(err => console.log(err.response))

        axiosAuth().get("/utility_email_requests/no_loa_no_delivery_name")
        .then(r => {
            setFullRequestList(r.data.requests)
        })
        .catch(err => console.log(err))
        axiosAuth().get("/utility_email_requests/loa_required")
        .then(r => {
            console.log(r.data.requests)
            setFullRequestList(r.data.requests)
        })
        .catch(err => console.log(err))
    },[])

    useEffect(_ => {
        if (selectedTemplate) {
            setTemplateText(selectedTemplate.body)
        } else {
            setTemplateText("")
        }
    }, [selectedTemplate])

    useEffect(_ => {
        setSentReceivedList(fullRequestList.filter(r => r.last_sent_date || r.last_received_date))
        setFollowUpList(fullRequestList.filter(r => r.follow_up_date))
        showCompleted ? setRequestList(fullRequestList) : setRequestList(fullRequestList.filter(r => ((!r.last_sent_date && !r.last_received_date && !r.follow_up_date) || ( r.follow_up_date && new Date(r.follow_up_date) <= new Date() )) ))
    }, [showCompleted, fullRequestList])

    const handleTemplateChange = e => {

        setSelectedTemplate(templates.find(t => t.id === +e.target.value))
    }

    const equalRequests = (r1, r2) => ["acct_num", "latest_invoice_date"].every(key => r1[key] === r2[key]) 
    
    
    const markAsSent = (request,complete) => {
        axiosAuth().post("/utility_email_requests/mark_as_sent", {request, complete})
        .then(res => {
            console.log(res.data)
            setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), {...res.data.sent_request, completed: complete}])
        })
        .catch(err => console.log(err))
    }
    const markAsReceived = (request) => {
        axiosAuth().post("/utility_email_requests/mark_as_received", request)
        .then(res => {
            console.log(res.data)
            request.last_received_date = res.data.request.last_received_date
            setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), request])
        })
        .catch(err => console.log(err))
    }


    const generateMailToLink = request => {
        if (!selectedTemplate) return `mailto:${request.delivery_email.split("-")[0].trim()}`

        let body = templateText;
        body = body.replace(/{{UTILITY_COMPANY_NAME}}/g, request.utility_company_name)
        body = body.replace(/{{PROPERTY_NAME}}/g, request.property_name)
        body = body.replace(/{{ACCOUNT_NUMBER}}/g, request.acct_num)
        body = body.replace(/{{CUSTOMER_COMPANY}}/, request.c2_name && request.c1_name ? `${request.c2_name} and ${request.c1_name}` : `${request.c2_name}` || `${request.c1_name}`)
        let mailToText = `mailto:${request.delivery_email.split("-")[0].trim()}?subject=${encodeURIComponent(selectedTemplate.subject + " - request #" + request.acct_num + "-t" + String(Date.now()).substring(-6) )}&body=${encodeURIComponent(body)}`

        return mailToText
    }

    const setFollowUpDate = (r, date) => {
        axiosAuth().post("/utility_email_requests/set_follow_up_date", {request: r, date})
        .then(r => console.log(r))
        .catch(err => console.log(err.response))
        setFullRequestList([...fullRequestList.filter(req => !equalRequests(req, r) ), {...r, follow_up_date: date}])

    }

    const handleDateRemoval = r => {
        setFollowUpDate(r, null)
        setDateVisible(dateVisible.filter(id => id !== r.id))
    }

    const sortByCompanyName = arr => {
        return arr.sort((a, b) => {
                const textA = a.utility_company_name.toUpperCase() + a.acct_num.toUpperCase()
                const textB = b.utility_company_name.toUpperCase() + b.acct_num.toUpperCase()
                return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
        })
    }

    const makeDateVisible = request_id => setDateVisible([...dateVisible, request_id])

    const getRequestClass = request => {
        return request.follow_up_date && new Date(request.follow_up_date) < new Date() 
            ? 'follow-up-due'
            : request.completed 
                ? 'completed-request' 
                : ""
    }

    const getStyle = i => i === tabIndex ? {color: "#fb8c00", border: "1px solid black"} : {color: "#222"}
    
    return (
        <RequestListContext.Provider value={{generateMailToLink, markAsSent, markAsReceived, setFollowUpDate, handleDateRemoval}}>
            <AppBar position="static" color="default">
            <h1>Utility Request List</h1>
                <Tabs   
                    centered 
                    indicatorColor="primary" 
                    value={tabIndex} 
                    onChange={(e, val) => setTabIndex(val)}>
                    <Tab label="All" {...a11yProps(2)} />
                    <Tab label="Open" {...a11yProps(0)} />
                    <Tab label="Sent/Received" {...a11yProps(1)} />
                    <Tab label="Follow Up" {...a11yProps(2)} />
                </Tabs>
            </AppBar>

            <TabPanel value={tabIndex} index={0}>
                <RequestListGrid requests={sortByCompanyName(fullRequestList)} />
            </TabPanel>
            <TabPanel value={tabIndex} index={1}>
                <RequestListGrid requests={sortByCompanyName(requestList)} />
            </TabPanel>
            <TabPanel value={tabIndex} index={2}>
                <RequestListGrid requests={sortByCompanyName(sentReceivedList)} />
            </TabPanel>
            <TabPanel value={tabIndex} index={3}>
                <RequestListGrid requests={sortByCompanyName(followUpList)} />
            </TabPanel>
            

            <div className="request-email-container">
                <div className="request-email-input template-select">
                    <label>Template:</label>
                    <select 
                        onChange={handleTemplateChange} 
                        value={selectedTemplate ? selectedTemplate.id : ""}>
                        <option>Select Template</option>
                        {templates.map(t => {
                            return <option key={t.id} value={t.id}>{t.name}</option>
                        })}
                    </select>
                    <textarea onChange={e => setTemplateText(e.target.value)} value={templateText} id="template-body">
                        
                    </textarea>
                </div>
            </div>
            <div className="request-list">
                <h1>
                    Request List
                </h1>
                <select disabled>
                    <option>No LOAs, No Contact</option>
                </select>
                <label>Show Sent Requests</label>
                <input 
                    type="checkbox"
                    checked={showCompleted}
                    onChange={_ => setShowCompleted(!showCompleted)} />
                    {sortByCompanyName(requestList).map(r => 
                        <div className={`request-container ${getRequestClass(r)}`} key={`${r.latest_invoice_date}${r.acct_num}`}>
                            <div className="request-title-bar">
                                <h2 style={{margin: 0}}>{r.property_name}</h2>
                                <a href={generateMailToLink(r)}>
                                    <Button>Open in Outlook</Button>
                                </a>
                            </div>
                                <h3 style={{marginLeft: 10, textAlign: "left"}} href={generateMailToLink(r)}>
                                    {r.acct_num} - {r.utility_company_name} {r.billing_status !== "Enter Me!" && <span>({r.billing_status})</span>}
                                </h3>
                                {!!r.last_sent_date && <h5 style={{marginLeft: 10, textAlign: "left"}}>Last Message Sent: {r.last_sent_date.split("T")[0]}</h5>}
                                {!!r.last_received_date && <h5 style={{marginLeft: 10, textAlign: "left"}}>Last Message Received: {r.last_received_date.split("T")[0]}</h5>}
                                <h5 style={{marginLeft: 10, textAlign: "left"}}>Latest invoice date: {r.latest_invoice_date.split("T")[0]}</h5>


                            <ul className="notes-container">
                                {r.notes && r.notes.split(";").map(note => <li key={`${r.id}` + note}>{note}</li>)}
                            </ul>
                            <div className="form-row">
                                {(dateVisible.includes(r.id) || r.follow_up_date)
                                ? <Button onClick={_ => handleDateRemoval(r) }>Remove follow up date</Button>
                                : <Button onClick={_ => makeDateVisible(r.id)}>
                                    Set a follow up Date
                                </Button>}
                                
                                {(dateVisible.includes(r.id) || r.follow_up_date) &&
                                    <div>
                                        <TextField
                                            id="date"
                                            label="Follow Up On"
                                            type="date"
                                            defaultValue={r.follow_up_date ? r.follow_up_date.split("T")[0] : ""}
                                            onChange={e => setFollowUpDate(r, e.target.value)}
                                            InputLabelProps={{
                                                shrink: true,
                                            }}
                                        />
                                    </div>
                                }
                                
                                {r.completed 
                                ? <Button variant="outlined" onClick={_ => markAsSent(r, false)}>Mark as Unsent</Button>
                                : <Button variant="outlined" onClick={_ => markAsSent(r, true)}>Mark as Sent</Button>}

                                <Button variant="outlined" onClick={_ => markAsReceived(r) }>Mark as Received</Button>

                            </div>

                        </div>    
                    )}
            </div>
        </RequestListContext.Provider>
    )
}