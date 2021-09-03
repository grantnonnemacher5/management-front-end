import {Modal, Typography, Dialog, Button} from "@material-ui/core"
import {useContext, useState} from 'react'
import RequestListContext from "../../contexts/RequestListContext";
import axiosAuth from "../../utils/axiosWithAuth";
import { emailRegex } from "../helpers/regex-helpers";
import Loader from "react-loader-spinner";

export default function SendEmailModal({setOpenSnackbar, openModal, request, handleClose}) {
    const {populateDynamicFields, selectedTemplate, markAsSent} = useContext(RequestListContext)
    const [loading, setLoading] = useState(false)
    let body = populateDynamicFields(selectedTemplate.body, request);

    const sendEmail = _ => {
        const emailMatch = request.delivery_email.match(emailRegex)
        if (!emailMatch) return
        const emailData = {
            body: populateDynamicFields(selectedTemplate.body, request),
            to:  emailMatch[0],
            subject: populateDynamicFields(selectedTemplate.subject, request)
        }
        setLoading(true)
        axiosAuth().post("/admin/utility_email_requests/send", emailData)
            .then(r => {
                handleClose()
                markAsSent(request, true)
                setOpenSnackbar(true)
                setLoading(false)
            })
            .catch(err => console.log(err))

    }

    return (
        <Dialog maxWidth={960} open={openModal} onClose={handleClose}>
            <div style={{width: 960, height: '60vh', padding: 10}}>
                <h2>Check your email before sending:</h2>

                <h3>To: {request.delivery_email}</h3>
                <h3>Subject: {populateDynamicFields(selectedTemplate.subject, request)}</h3>

                <pre>{populateDynamicFields(selectedTemplate.body, request)}</pre>
                <div style={{display: 'flex' }}>
                    <Button variant="outlined" onClick={handleClose}>Close</Button>
                    <Button disabled variant="contained" onClick={sendEmail}>Send</Button>
                    <Loader
                        style={{marginLeft: 5, opacity: loading ? 1 : 0}}
                        type="Oval"
                        color="orange"
                        height={40}
                        width={40} />
                </div>
            </div>
        </Dialog>
    )
}