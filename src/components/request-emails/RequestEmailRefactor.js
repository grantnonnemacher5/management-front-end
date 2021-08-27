import {useState, useEffect, useContext} from "react";
import "./RequestEmail.scss";
import axiosAuth from "../../utils/axiosWithAuth";
import RequestListGrid from "./RequestListGrid";
import {TextField, Button, AppBar, Tabs, Tab, InputLabel} from "@material-ui/core"
import TabPanel from "./TabPanel"
import {a11yProps} from "../helpers/a11y"
import RequestListContext from "../../contexts/RequestListContext";
import Select from '@material-ui/core/Select';
import NativeSelect from '@material-ui/core/NativeSelect';
import Loader from "react-loader-spinner";
import EmailTemplates from "./EmailTemplates";
import UserContext from "../../contexts/UserContext"
import Templates from "./EmailTemplates"


export default function RequestEmail() {
    const [templates, setTemplates] = useState([])
    const {selectedTemplate, setSelectedTemplate} = useContext(UserContext)
    const [requestList, setRequestList] = useState([])
    const [fullRequestList, setFullRequestList] = useState([])
    const [dateVisible, setDateVisible] = useState([])
    const [tabIndex, setTabIndex] = useState(0)
    const [sentReceivedList, setSentReceivedList] = useState([])
    const [followUpList, setFollowUpList] = useState([])
    const [selectedRequestList, setSelectedRequestList] = useState("all_requests")
    const [loading, setLoading] = useState(false)

    useEffect(_ => {


        fetchRequestList(selectedRequestList)

    },[selectedRequestList])

    

    useEffect(_ => {
        if (templates.length === 1) setSelectedTemplate(templates[0])
    },[templates])

    const fetchRequestList = listName => {
        setLoading(true)
        axiosAuth().get(`/utility_email_requests/${listName}`)
        .then(r => {
            console.log(r.data.requests)
            setFullRequestList(r.data.requests)
            setLoading(false)
        })
        .catch(err => console.log(err))
    }



    useEffect(_ => {
        setSentReceivedList(fullRequestList.filter(r => r.last_sent_date || r.last_received_date))
        setFollowUpList(fullRequestList.filter(r => r.follow_up_date))
        setRequestList(fullRequestList.filter(r => (!r.last_sent_date 
                                                    && !r.last_received_date 
                                                    && !r.follow_up_date) 
                                                || ( r.follow_up_date 
                                                    && new Date(r.follow_up_date) <= new Date() ) 
                        ))
    }, [fullRequestList])



    const equalRequests = (r1, r2) => ["acct_num", "latest_invoice_date"].every(key => r1[key] === r2[key]) 
    
    
    const markAsSent = (request,complete) => {
        axiosAuth().post("/utility_email_requests/mark_as_sent", {request, complete})
        .then(res => {
            console.log(res.data)
            setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), res.data.sent_request])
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

        let body = selectedTemplate.body;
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

    return (
        <RequestListContext.Provider value={{generateMailToLink, markAsSent, markAsReceived, setFollowUpDate, handleDateRemoval, selectedTemplate }}>
            <EmailTemplates />
            <AppBar position="static" color="default">
            <h1>Utility Request List</h1>
            <div className="select-container">
                <InputLabel htmlFor="request-list-select">Request Type</InputLabel>
                <NativeSelect style={{height: 40, width: 300, margin: "0px 10px" }}
                        value={selectedRequestList}
                        onChange={e => setSelectedRequestList(e.target.value)}
                        name="request-list-select"
                        label="Request Type"                        
                >
                    <option value="all_requests">All</option>
                    <option value="no_loa_no_delivery_name">No LOAs, No Contact</option>
                    <option value="has_delivery_name">Has Delivery Name</option>
                    <option value="loa_required">Requires LOA</option>
                </NativeSelect>
                {loading && <Loader
                    type="Oval"
                    color="orange"
                    height={40}
                    width={40} />}
            </div>
                <Tabs   
                    centered 
                    indicatorColor="primary" 
                    value={tabIndex} 
                    onChange={(e, val) => setTabIndex(val)}>
                    <Tab label="All" {...a11yProps(2)} />
                    <Tab label="Open" {...a11yProps(0)} />
                    <Tab label="Sent/Received" {...a11yProps(1)} />
                    <Tab label="Follow Up" {...a11yProps(2)} />
                    <Tab label="Manage Templates" {...a11yProps(4)} />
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
            <TabPanel value={tabIndex} index={4}>
                <Templates />
            </TabPanel>
            

            
        </RequestListContext.Provider>
    )
}