import {Link, Modal, Typography, Dialog, Button, TextareaAutosize, TextField} from "@material-ui/core"
import {useContext, useState, useEffect} from 'react'
import RequestListContext from "../../contexts/RequestListContext";
import axiosAuth from "../../utils/axiosWithAuth";
import { emailRegex } from "../helpers/regex-helpers";
import Loader from "react-loader-spinner";

export default function SendEmailModal({setOpenSnackbar, openModal, request, handleClose}) {
    const {editEmailInitial, fetchIssues, fetchRequestList, selectedRequestList, selectedTemplate, markAsSent, selectedRequest} = useContext(RequestListContext)
    const [loading, setLoading] = useState(false)
    const [editEmail, setEditEmail] = useState({
        subject: "",
        body: "",
        attachments: [],
        to: ""
    })

    useEffect(_ => {
        if (openModal) {
            setEditEmail(editEmailInitial)
        }
    }, [openModal])

    const sendEmail = (email, request) => {

        setLoading(true)
        axiosAuth().post("/admin/utility_email_requests/send", {email, request})
            .then(r => {
                handleClose()
                setOpenSnackbar(true)
                setLoading(false)
                if (email.isIssue) {
                    fetchIssues()
                } else {
                    fetchRequestList(selectedRequestList)
                }
            })
            .catch(err => console.log(err))

    }

    const styles = {
        field: {
            marginBottom: 10,
        }
    }

    const handleEditEmailChange = e => setEditEmail({...editEmail, [e.target.name]: e.target.value})

    return (
        <Dialog maxWidth={1260} open={openModal} onClose={handleClose}>
            <div style={{width: 1260, height: '80vh', padding: 20}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
                    <div style={{display: 'flex' }}>
                        <Typography variant="h3">Preview</Typography>
                        <Button style={{marginLeft: 20}} variant="contained" onClick={_ => sendEmail(editEmail, selectedRequest)}>Send</Button>
                        <Loader
                            style={{marginLeft: 5, opacity: loading ? 1 : 0}}
                            type="Oval"
                            color="orange"
                            height={40}
                            width={40} />
                    </div>
                    <div style={{display: 'flex' }}>
                        <Button variant="outlined" onClick={handleClose}>Close X</Button>
                    </div>
                </div>
                <div className="preview-fields">
                    <TextField
                        required
                        id="outlined-required"
                        label="To"
                        name="to"
                        value={editEmail.to}
                        style={styles.field}
                        onChange={handleEditEmailChange}
                        />
                    <TextField
                        required
                        name="subject"
                        style={styles.field}
                        id="outlined-required"
                        label="Subject"
                        value={editEmail.subject}
                        onChange={handleEditEmailChange}
                        />
                    <TextField
                        multiline 
                        style={styles.field}
                        value={editEmail.body}
                        name="body"
                        onChange={handleEditEmailChange}
                        />
                </div>
                {!!editEmail.attachments && !!editEmail.attachments.length && 
                <>
                <Typography variant="h4">Attachments</Typography>
                    {editEmail.attachments.map(a => {
                        return <Link href={a.download_url} target="_blank">{a.filename}</Link>
                    })}
                </>}
            </div>
        </Dialog>
    )
}