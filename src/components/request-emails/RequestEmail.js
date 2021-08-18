import {useState, useEffect} from "react";
import "./RequestEmail.scss";
import axiosAuth from "../../utils/axiosWithAuth";
import { isNullableTypeAnnotation } from "@babel/types";

export default function RequestEmail() {
    const [templates, setTemplates] = useState([])
    const [selectedTemplate, setSelectedTemplate] = useState("")
    const [templateText, setTemplateText] = useState("")
    const [outputText, setOutputText] = useState("")
    const [dbData, setDbData] = useState(null)
    const [requestList, setRequestList] = useState([])

    useEffect(_ => {
        axiosAuth().get("/request_emails/templates")
        .then(r => setTemplates(r.data.templates))
        .catch(err => console.log(err.response))

        axiosAuth().get("/request_emails/24744")
        .then(r => setDbData(r.data.response))
        .catch(err => console.log(err))

        axiosAuth().get("/request_emails/no_loa_no_delivery_name")
        .then(r => {
            console.table(r.data.response)
            setRequestList(r.data.response[0])
        })
        .catch(err => console.log(err))
    },[])

    useEffect(_ => {
        console.log(selectedTemplate)
        if (selectedTemplate) {
            setTemplateText(selectedTemplate.body)
        } else {
            setTemplateText("")
        }


    }, [selectedTemplate])

    const handleTemplateChange = e => {
        console.log(e.target.value)
        console.log(templates)
        console.log(templates.find(t => t.id === +e.target.value))
        setSelectedTemplate(templates.find(t => t.id === +e.target.value))
    }
    

    const generateEmail = _ => {
        const {address, utility_account, utility_company} = dbData
        let outputTextBuilder = templateText;

        outputTextBuilder = outputTextBuilder.replace(/{{UTILITY_COMPANY_NAME}}/g, dbData.utility_company.name)
        outputTextBuilder = outputTextBuilder.replace(/{{ACCOUNT_NUMBER}}/g, dbData.utility_account.acct_num)
        outputTextBuilder = outputTextBuilder.replace(/{{SERVICE_ADDRESS}}/g, `\n${address.street1}${address.street2 ? "\n" + address.street2 : ""}\n${address.city}, ${address.state} ${address.country}`)
        console.log(outputTextBuilder)
        setOutputText(outputTextBuilder)
    }

    const generateMailToLink = request => {
        if (!selectedTemplate) return `mailto:${request.Email.split("-")[0].trim()}`

        let body = templateText;
        body = body.replace(/{{UTILITY_COMPANY_NAME}}/g, request["Utility Company"])
        body = body.replace(/{{PROPERTY_NAME}}/g, request["Property"])
        body = body.replace(/{{ACCOUNT_NUMBER}}/g, request["Account #"])
        body = body.replace(/{{CUSTOMER_COMPANY}}/, request["C2 Company"] && request["C1 Company"] ? `${request["C2 Company"]} and ${request["C1 Company"]}` : `${request["C2 Company"]}` || `${request["C1 Company"]}`)
        console.log(request.Email.split("-")[0].trim())
        let mailToText = `mailto:${request.Email.split("-")[0].trim()}?subject=${encodeURIComponent(selectedTemplate.subject + " - request #" + request["Account #"] + "-t" + Date.now())}&body=${encodeURIComponent(body)}`

        return mailToText
    }

    const openAllEmails = _ => {
        // this is prevented in chrome or firefox
        requestList.slice(0,10).forEach(req => {
            window.open(generateMailToLink(req),"_blank",'PopUp1');
        })
    }
    
    return (
        <>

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
            <button onClick={generateEmail}>Generate Email</button>
            <div className="request-email-input email-output">
                <textarea 
                    onChange={e => setOutputText(e.target.value)}
                    value={outputText}
                    id="email-output">

                </textarea>
            </div>
        </div>
        <div className="request-list">
            <h1>
                Request List
                {/* <button onClick={openAllEmails}>OPEN ALL</button> */}
            </h1>
            <select disabled>
                <option>No LOAs, No Contact</option>
            </select>
            {selectedTemplate && requestList.map(r => 
            
                <div className="request-container" key={r["Account #"]}>
                    <h3 href={generateMailToLink(r)}>{r["Account #"]} - {r["Utility Company"]} - <a href={generateMailToLink(r)}>Compose Email</a></h3>
                    
                    <ul className="notes-container">
                        {r["Notes"] && r["Notes"].split(";").map(note => <li>{note}</li>)}
                    </ul>
                </div>    
            )}
        </div>
        </>
    )
}