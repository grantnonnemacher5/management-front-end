import {useState, useEffect} from "react";
import "./RequestEmail.scss";
import axiosAuth from "../../utils/axiosWithAuth";
import { isNullableTypeAnnotation } from "@babel/types";

export default function RequestEmail() {
    const [templates, setTemplates] = useState([])
    const [selectedTemplate, setSelectedTemplate] = useState(null)
    const [templateText, setTemplateText] = useState("")
    const [outputText, setOutputText] = useState("")
    const [dbData, setDbData] = useState(null)

    useEffect(_ => {
        axiosAuth().get("/request_emails/templates")
        .then(r => setTemplates(r.data.templates))
        .catch(err => console.log(err.response))

        axiosAuth().get("/request_emails/24744")
        .then(r => setDbData(r.data.response))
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
    
    return (
        <div className="request-email-container">
            <div className="request-email-input template-select">
                <label>Template:</label>
                <select 
                    onChange={handleTemplateChange} 
                    value={selectedTemplate ? selectedTemplate.id : null}>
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
    )
}