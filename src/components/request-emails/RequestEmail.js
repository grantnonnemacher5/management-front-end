import {useState, useEffect, useContext} from "react";
import "./RequestEmail.scss";
import axiosAuth from "../../utils/axiosWithAuth";
import RequestListGrid from "./RequestListGrid";
import {ListSubheader, TextField, MenuItem, AppBar, Tabs, Tab, InputLabel, Select, makeStyles} from "@material-ui/core"
import TabPanel from "./TabPanel"
import {a11yProps} from "../helpers/a11y"
import RequestListContext from "../../contexts/RequestListContext";
import Loader from "react-loader-spinner";
import UserContext from "../../contexts/UserContext"
import EmailTemplateForm from "./EmailTemplates"
import {getFormattedDate, requestHasAlarm} from "../helpers/date-helpers"
import moment from 'moment'

import {emailRegex} from "../helpers/regex-helpers"

export default function RequestEmail() {
    const {selectedTemplate, setSelectedTemplate} = useContext(UserContext)
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [requestList, setRequestList] = useState([])
    const [fullRequestList, setFullRequestList] = useState([])
    const [dateVisible, setDateVisible] = useState([])
    const [tabIndex, setTabIndex] = useState(0)
    const [viewingIssues, setViewingIssues] = useState(false)
    const [sentReceivedList, setSentReceivedList] = useState([])
    const [followUpList, setFollowUpList] = useState([])
    const [selectedRequestList, setSelectedRequestList] = useState("all_requests")
    const [issues, setIssues] = useState([])
    const [onboardings, setOnboardings] = useState([])
    const [loading, setLoading] = useState(false)
    const [previewEmailHtml, setPreviewEmailHtml] = useState("")
    const [templates, setTemplates] = useState([])
    const [groupedTemplates, setGroupedTemplates] = useState([<ListSubheader>Loading...</ListSubheader>])
    const [authLetters,  setAuthLetters] = useState([])
    const [openNotesModal, setOpenNotesModal] = useState(false)
    const [completeList, setCompleteList] = useState([])

    const INITIAL_TEMPLATE = {
        Ongoing: [],
        Issue: [],
        Onboarding: [],
        Hive: []
    }

    const OPEN_TAB_OMITTED_DELIVERY_METHODS = ["Emailed", "Emailed Quarterly", "Emailed Bi-monthly", "ARDEM Emailed", "ARDEM Emailed Quarterly", "ARDEM Emailed Bi-monthly"]

    const useStyles= makeStyles(theme => ({
        paper: {
            position: 'absolute',
            width: '50%',
            backgroundColor: 'white',
            border: '2px solid black',
            boxShadow: "2px 2px 2px #888888",
            padding: theme.spacing(2,4,3),
            top: `${5}%`,
            left: `${50}%`,
            transform: `translate(-${50}%, 0%)`
        },
        templateSelect: {
            width: 400, 
            marginLeft: 5, 
            textAlign: 'left', 
            padding: 5
        }
    }))


    useEffect(_ => {
        axiosAuth().get("/admin/utility_email_requests/issues/")
            .then(r => {
                console.log("issues", r.data.requests)
                setIssues(r.data.requests.issues)
                setOnboardings(r.data.requests.onboardings)
            })
            .catch(err => console.log(err.response))
    }, [])

    useEffect(_ => {
        const h = {...INITIAL_TEMPLATE}
        console.log("templates", templates)
        templates.forEach((t) => h[t.template_type].push(t))
        console.log(h)
        const templateSelect = []
        Object.keys(h).forEach(key => {
            templateSelect.push(<ListSubheader style={{fontSize: "1.25rem"}}>{key == "Issue" ? "On-Issue" : key}</ListSubheader>)
            h[key].forEach(t => {
                templateSelect.push(<MenuItem key={"template-" + t.id} value={t.id}>{t.name}</MenuItem>)
            })
        })
        setGroupedTemplates(templateSelect)

    }, [templates])
    

    useEffect(_ => {


        fetchRequestList(selectedRequestList)

    },[selectedRequestList])

    useEffect(_ => {
        axiosAuth().post("/admin/utility_email_requests/authorization_letters/", selectedRequest)
            .then(r => setAuthLetters(r.data.letters))
            .catch(err => console.log(err.response))

    }, [selectedRequest])

    useEffect( _ => {
        axiosAuth().get("/admin/utility_email_requests/templates")
        .then(r => {
            console.log(r.data.templates)
            setTemplates(r.data.templates.sort(( a, b) => a.name.localeCompare(b.name) ))
         })
        .catch(err => console.log(err.response))
    },[])


    useEffect(_ => {
        if (!selectedTemplate.name && templates && templates[0]  ) setSelectedTemplate(templates[0])
    },[templates])

    const fetchRequestList = listName => {
        setLoading(true)
        axiosAuth().get(`/admin/utility_email_requests/${listName}`)
        .then(listR => {
            setFullRequestList(listR.data.requests)
            axiosAuth().get(`/admin/utility_email_requests/alltab`)
            .then(alltabR => {
                let newList = alltabR.data.requests;
                if (listName.includes("no_loa")) {
                    newList = newList.filter(r => !r.loa_required)
                } else if (listName.includes("has_delivery_name")) {
                    newList = newList.filter(r => r.delivery_name )
                } else if (listName.includes("loa_required")) {
                    newList = newList.filter(r => r.loa_required)
                } 
                setCompleteList(newList)
                setLoading(false)
            }).catch(console.log)
        })
        .catch(err => console.log(err))
    }



    useEffect(_ => {
        setSentReceivedList(completeList.filter(r => r.last_sent_date || r.last_received_date))
        setFollowUpList(completeList.filter(r => r.follow_up_date))
        setRequestList(fullRequestList.filter(r => !OPEN_TAB_OMITTED_DELIVERY_METHODS.includes(r.delivery_method) && ((!r.last_sent_date 
                                                    && !r.last_received_date 
                                                    && !r.follow_up_date) 
                                                || ( r.follow_up_date 
                                                    && new Date(r.follow_up_date) <= new Date() ) 
                                                || (requestHasAlarm(r)))
                        ))
    }, [fullRequestList, completeList])



    const equalRequests = (r1, r2) => ["acct_num", "latest_invoice_date"].every(key => r1[key] === r2[key]) 
    
    
    const markAsSent = (request,complete) => {
        axiosAuth().post("/admin/utility_email_requests/mark_as_sent", {request, complete})
        .then(res => {
            if (fullRequestList.find(r => equalRequests(request, r))) {
                setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), res.data.sent_request])
            }
            if (completeList.find(r => equalRequests(request, r))) {
                setCompleteList([...completeList.filter(r =>  !equalRequests(request, r)), res.data.sent_request])
            }
            if (issues.find(i => equalRequests(request, i))) {
                setIssues([...issues.filter(r =>  !equalRequests(request, r)), res.data.sent_request])
            }
            if (onboardings.find(i => equalRequests(request, i))) {
                setOnboardings([...onboardings.filter(r =>  !equalRequests(request, r)), res.data.sent_request])
            }
        })
        .catch(err => console.log(err))
    }
    const markAsReceived = (request, complete) => {
        axiosAuth().post("/admin/utility_email_requests/mark_as_received", {request, complete})
        .then(res => {
            request.last_received_date = res.data.request.last_received_date
            if (fullRequestList.find(r => equalRequests(request, r))) {
                setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), request])
            }
            if (completeList.find(r => equalRequests(request, r))) {
                setCompleteList([...completeList.filter(r =>  !equalRequests(request, r)), request])
            }
            if (issues.find(i => equalRequests(request, i))) {
                setIssues([...issues.filter(r =>  !equalRequests(request, r)), request])
            }
            if (onboardings.find(i => equalRequests(request, i))) {
                setOnboardings([...onboardings.filter(r =>  !equalRequests(request, r)), request])
            }
        })
        .catch(err => console.log(err))
    }

    function handleAutomationToggle(request) {
        const setting = viewingIssues ? !request.exclude_from_automated_issues : !request.exclude_from_automated_requests
        
        const body = {
            issue: viewingIssues,
            setting,
            acctId: request.utility_account_id
        }
        console.log(body)
        axiosAuth().post("/admin/utility_email_requests/update-automation", body)
        .then(response => {
            console.log(response)
            console.log(`exclude_from_automated_${viewingIssues ? "issues": "requests"}`)
            const newRequest = {...request, [`exclude_from_automated_${viewingIssues ? "issues": "requests"}`]: setting}
            console.log("newRequest", newRequest)
            if (fullRequestList.find(r => equalRequests(request, r))) {
                setFullRequestList([...fullRequestList.filter(r =>  !equalRequests(request, r)), newRequest])
            }
            if (completeList.find(r => equalRequests(request, r))) {
                setCompleteList([...completeList.filter(r =>  !equalRequests(request, r)), newRequest])
            }
            if (issues.find(i => equalRequests(request, i))) {
                setIssues([...issues.filter(r =>  !equalRequests(request, r)), newRequest])
            }
            if (onboardings.find(i => equalRequests(request, i))) {
                setOnboardings([...onboardings.filter(r =>  !equalRequests(request, r)), newRequest])
            }
        })
        .catch(e => console.log(e))
    }
    
    const setFollowUpDate = (r, date) => {
        axiosAuth().post("/admin/utility_email_requests/set_follow_up_date", {request: r, date})
        .then(r => console.log(r))
        .catch(err => console.log(err.response))
        if (fullRequestList.find(req => equalRequests(r, req))) {
            setFullRequestList([...fullRequestList.filter(req => !equalRequests(req, r) ), {...r, follow_up_date: date}])
        }
        if (completeList.find(req => equalRequests(r, req))) {
            setCompleteList([...completeList.filter(req =>  !equalRequests(req, r)), {...r, follow_up_date: date}])
        }
        if (issues.find(i => equalRequests(r, i))) {
            setIssues([...issues.filter(i =>  !equalRequests(r, i)), {...r, follow_up_date: date}])
        }
        if (onboardings.find(i => equalRequests(r, i))) {
            setOnboardings([...onboardings.filter(i =>  !equalRequests(r, i)), {...r, follow_up_date: date}])
        }
    }
    
    const previewEmail = request => {
        if (!selectedTemplate) return // don't send blank emails
        
        let body = populateDynamicFields(selectedTemplate.body, request);
        
        let subject = selectedTemplate.subject + "-request-#" + request.utility_account_meter_id + "-" + String(Date.now())
        
        let to = request.delivery_email
        const email = { body, subject, to }
        axiosAuth().post("/admin/utility_email_requests/preview", email)
        .then(r => setPreviewEmailHtml(r.data))
        .catch(e => console.log(e.response))
        
    }
    
    const getAuthLetters = request => {
        
    }
    
    const populateDynamicFields = (body, request) => {
        body = body.replace(/{{UTILITY_COMPANY_NAME}}/g, request.utility_company_name)
        body = body.replace(/{{PROPERTY_NAME}}/g, request.property_name)
        body = body.replace(/{{ACCOUNT_NUMBER}}/g, request.acct_num)
        body = body.replace(/{{C1_NAME}}/g, request.c1_name || '')
        body = body.replace(/{{C2_NAME}}/g, `${request.c2_name}`)
        body = body.replace(/{{ASSOCIATION_TYPE}}/g, `${request.association_type}`)
        body = body.replace(/{{ENERGY_TYPE}}/g, `${request.energy_type_name}`)
        body = body.replace(/{{LATEST_INVOICE_DATE}}/g, getFormattedDate(new Date(request.latest_invoice_date).getTime() + (1000 * 60 * 60 * 24)) )
        body = body.replace(/{{ELIGIBILITY_END_MONTH}}/g, moment(new Date(request.eligibility_end_month).getTime() + (1000 * 60 * 60 * 24)).format("MMMM YYYY"))
        if (request.tax_id) {
            body = body.replace(/{{TAX_ID}}/g, request.tax_id )
        } 
        if (request.online_access_username) body = body.replace(/{{ONLINE_ACCESS_USERNAME}}/g, request.online_access_username)
        if (request.online_access_password) body = body.replace(/{{ONLINE_ACCESS_PASSWORD}}/g, request.online_access_password)
        if (request.online_access_url) body = body.replace(/{{ONLINE_ACCESS_URL}}/g, request.online_access_url)
        if (request.service_address) {
            body = body.replace(/{{SERVICE_ADDRESS}}/g, request.service_address )
        } 
        if (request.master_acct_num) {
            body = body.replace(/{{MASTER_ACCOUNT_NUMBER}}/g, request.master_acct_num)
        }
        if (request.service_name) {
            body = body.replace(/{{SERVICE_NAME}}/g, request.service_name)
        }
        if (request.delivery_name) {
            body = body.replace(/{{DELIVERY_NAME}}/g, request.delivery_name)
        }
        if (request.delivery_email) {
            body = body.replace(/{{DELIVERY_EMAIL}}/g, request.delivery_email)
        }
        if (request.non_invoice_request) {
            body = body.replace(/{{NON_INVOICE_REQUEST}}/g, request.non_invoice_request)
        }
        const meterNum = request.uam_meter_num || request.um_meter_num
        if (meterNum) {
            body = body.replace(/{{METER_NUMBER}}/g, meterNum)
        }
        return body
    }

      
      function copyToClipboard(str) {
        let el = document.createElement('textarea');
        el.value = str;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      };

    const handleMailToClick = (e, mailto, request) => {
        const startValue = mailto
        mailto = decodeURIComponent(decodeURIComponent(mailto))
        console.log("mailto", mailto)
        const mailtoStart = mailto.split("?subject=")[0]
        const subject = mailto.split("subject=")[1].split("&body=")[0]
        const body = mailto.split("&body=")[1]
        console.log("body", body)
        if (body.includes("{{CUSTOMER_REQUEST_ACCOUNTS}}") || body.includes("{{GAP_START}}") || body.includes("{{PROPERTY_NAMES_FOR}}") || body.includes("ACCOUNT_NUMBERS_FOR")) {
            e.preventDefault()
            axiosAuth().post("/admin/utility_email_requests/get_request_data", {request})
            .then(r => {
                console.log(r)
                const {gaps, loginStrings, deliveryStrings, gapAcctNums, gapPropertyNames} = r.data;
                let newBody = body;
                console.log("gapPropertyNames", gapPropertyNames)
                if (r.data.accountsString) {
                    newBody = newBody.replace(/{{CUSTOMER_REQUEST_ACCOUNTS}}/gi, r.data.accountsString)
                }
                if (gapAcctNums) {
                    newBody = newBody.replace(/{{COMPANY_ACCOUNTS_WITH_SAME_GAP}}/ig, gapAcctNums)
                }
                if (gapPropertyNames) {
                    newBody = newBody.replace(/{{COMPANY_PROPERTIES_WITH_SAME_GAP}}/ig, gapPropertyNames)
                }
                if (gaps.length) {
                    newBody = newBody.replace(/{{GAP_START}}/g, gaps[gaps.length - 1][0])
                    newBody = newBody.replace(/{{GAP_END}}/g, gaps[gaps.length - 1][1])
                }
                if (newBody.includes("FOR_LOGIN") && loginStrings) {
                    newBody = newBody.replace(/{{PROPERTY_NAMES_FOR_LOGIN}}/g, loginStrings.propertyNames)
                    newBody = newBody.replace(/{{ACCOUNT_NUMBERS_FOR_LOGIN}}/g, loginStrings.accountNumbers)
                    newBody = newBody.replace(/{{UTILITY_COMPANIES_FOR_LOGIN}}/g, loginStrings.companyNames)
                }
                if (newBody.includes("FOR_DELIVERY_EMAIL") && deliveryStrings) {
                    newBody = newBody.replace(/{{PROPERTY_NAMES_FOR_DELIVERY_EMAIL}}/g, deliveryStrings.propertyNames)
                    newBody = newBody.replace(/{{UTILITY_COMPANIES_FOR_DELIVERY_EMAIL}}/g, deliveryStrings.companyNames)
                    newBody = newBody.replace(/{{ACCOUNT_NUMBERS_FOR_DELIVERY_EMAIL}}/g, deliveryStrings.accountNumbers)
                }
                console.log(newBody)
                if (r.data.accountsString || gaps.length || 
                    (loginStrings && (loginStrings.propertyNames || loginStrings.accountNumbers)) ||
                    (deliveryStrings && (deliveryStrings.propertyNames || deliveryStrings.accountNumbers || deliveryStrings.companyNames))
                    ) {
                    const isFirefox = typeof InstallTrigger !== 'undefined';
                    if (!isFirefox) {
                        if (`${mailtoStart}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(newBody)}`.length >= 1900) {
                            copyToClipboard(newBody)
                            newBody = "** Press Ctrl-A, Ctrl-V to paste large email message **"
                        }
                    }
                    window.location.href = `${mailtoStart}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(newBody)}`
                } else {
                    window.location.href = startValue
                }
            })
        }
    }
    
    
    
    const generateMailToLink = (request, template_id, issue) => {
        // if (process.env.REACT_APP_ENV == "qa") {
        //     request.delivery_email = "requests@energyprint.com"
        // }
        if (!selectedTemplate) return `mailto:${request.delivery_email.split("-")[0].trim()}`
        let mailToText;
        let savedTemplate;
        if (template_id) savedTemplate = templates.find(t => t.id == template_id)
        let body = populateDynamicFields(savedTemplate ? savedTemplate.body : selectedTemplate.body, request);
        let subject = populateDynamicFields(savedTemplate ? savedTemplate.subject : selectedTemplate.subject, request)
        
        let deliveryEmailMatch = ( request.delivery_email && request.delivery_email.match(emailRegex)) || ["NO EMAIL MATCHED"]
        if (!request.delivery_email && !issue) {
            mailToText = `mailto:no_email?subject=${encodeURIComponent(subject + " - request #" + request.utility_account_meter_id + "-" + String(Date.now()) )}&body=${encodeURIComponent(body)}`
        }
        
         else {
            if (issue) {
                mailToText = `mailto:${request.property_issue_contact || request.company_issue_contact || request.c1_issue_contact || 'no_issue_contact'}?subject=${encodeURIComponent(subject + " - request #" + request.utility_account_meter_id + "-" + String(Date.now()) )}&body=${encodeURIComponent(body)}`
            } else {
                mailToText = `mailto:${deliveryEmailMatch[0].replace(/\s/g, "").replace(/[^\w]$/, "").replace(/[;&]/g, ",")}?subject=${encodeURIComponent(subject + " - request #" + request.utility_account_meter_id + "-" + String(Date.now()) )}&body=${encodeURIComponent(body)}`
            }
        }
        
        return mailToText
    }
    
    const setEmailTemplateId = (r, email_template_id)=> {
        console.log(r, email_template_id)
        const req = {
            email_template_id,
            utility_account_id: r.utility_account_id, 
        }
        axiosAuth().put("/admin/utility_email_requests/settemplateid", req)
        .then(console.log).catch(console.error)

        setFullRequestList([...fullRequestList.filter(req => !equalRequests(req, r) ), {...r, email_template_id}])
        setCompleteList([...completeList.filter(req =>  !equalRequests(req, r)), {...r, email_template_id}])
    }

    const setRequestOnWeek = (r, n)=> {

        const req = {
            request: r,
            request_on_week: n
        }
        axiosAuth().put("/admin/utility_email_requests/setRequestOnWeek", req)
        .then(console.log).catch(console.error)

        setFullRequestList([...fullRequestList.filter(req => !equalRequests(req, r) ), {...r, request_on_week: n}])
        setCompleteList([...completeList.filter(req =>  !equalRequests(req, r)), {...r, request_on_week: n}])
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

    const handleTemplateChange = e => {
        setSelectedTemplate(templates.find(t => t.id === +e.target.value))
    }

    useEffect(_ => {
        setViewingIssues(tabIndex == 4 ? true : false)
    },[tabIndex])

    useEffect(_ => {
        if (selectedRequest) {
            setSelectedRequest(completeList.find(r => r.id == selectedRequest.id) || issues.find(r => r.id == selectedRequest.id))
        }
    }, [fullRequestList, completeList, issues])
    const styles=useStyles()
    return (
        <RequestListContext.Provider value={{viewingIssues, groupedTemplates, setRequestOnWeek, handleAutomationToggle, openNotesModal, setOpenNotesModal, authLetters, populateDynamicFields, selectedRequest, getAuthLetters, setSelectedRequest, templates, setTemplates, previewEmail, generateMailToLink, handleMailToClick, markAsSent, markAsReceived, setFollowUpDate, handleDateRemoval, selectedTemplate, setEmailTemplateId }}>

            <AppBar position="static" color="default">
            {!!previewEmailHtml && <div>
                <div dangerouslySetInnerHTML={{__html: previewEmailHtml }}>

                </div>
            </div>}
            <h1>Utility Request List</h1>
            <div className="select-container">
                <InputLabel htmlFor="request-list-select">Request Type:</InputLabel>
                <Select style={{height: 40, textAlign: 'left', width: 200, margin: "0px 10px" }}
                        value={selectedRequestList}
                        onChange={e => setSelectedRequestList(e.target.value)}
                        name="request-list-select"
                        label="Request Type"                        
                >
                

                    <MenuItem value="all_requests">All</MenuItem>
                    <MenuItem value="no_loa_no_delivery_name">No LOAs, No Contact</MenuItem>
                    <MenuItem value="has_delivery_name">Has Delivery Name</MenuItem>
                    <MenuItem value="loa_required">Requires LOA</MenuItem>
                </Select>
                <InputLabel style={{marginLeft: 20}}  htmlFor="request-list-select">Selected Template:</InputLabel>

                <Select
                    name="main-template-select"
                    label="Template"
                    variant='standard'
                    className={styles.templateSelect}
                    onChange={handleTemplateChange} 
                    value={selectedTemplate.id || ""}>
                    {groupedTemplates}
                </Select>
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
                    <Tab label="All" {...a11yProps(0)} />
                    <Tab label="Open" {...a11yProps(1)} />
                    <Tab label="Sent/Received" {...a11yProps(2)} />
                    <Tab label="Follow Up" {...a11yProps(3)} />
                    <Tab label="On Issue" {...a11yProps(4)} />
                    <Tab label="Onboarding" {...a11yProps(5)} />
                    <Tab label="Manage Templates" {...a11yProps(6)} />
                </Tabs>
            </AppBar>

            <TabPanel value={tabIndex} index={0}>
                <RequestListGrid requests={sortByCompanyName(completeList)} />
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
                <RequestListGrid requests={sortByCompanyName(issues)} issue={true} />
            </TabPanel>
            <TabPanel value={tabIndex} index={5}>
                <RequestListGrid requests={sortByCompanyName(onboardings)} />
            </TabPanel>
            <TabPanel value={tabIndex} index={6}>
                <EmailTemplateForm />
            </TabPanel>
            

            
        </RequestListContext.Provider>
    )
}