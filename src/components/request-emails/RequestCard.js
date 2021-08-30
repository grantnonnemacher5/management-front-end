import {useContext} from "react";
import {Button} from "@material-ui/core"
import RequestListContext from "../../contexts/RequestListContext"

export default function RequestCard({r}) {
    const {generateMailToLink} = useContext(RequestListContext)
    return(
        <div className={`request-container ${r.completed ? 'completed_request' : ""}`} key={r.id}>

                    <div className="request-title-bar">
                        <h3 href={generateMailToLink(r)}>
                            {r.acct_num} - {r.utility_company_name}
                        </h3>
                        <a href={generateMailToLink(r)}>
                            <Button>Open in Outlook</Button>
                        </a>
                    </div>

                    <ul className="notes-container">
                        {r.notes && r.notes.split(";").map(note => <li key={`${r.id}` + note}>{note}</li>)}
                    </ul>
                    {/* <div className="form-row">
                        {(dateVisible.includes(r.id) || r.follow_up_date)
                        ? <Button onClick={_ => handleDateRemoval(r) }>Remove follow up date</Button>
                        : <Button onClick={_ => setDateVisible([...dateVisible, r.id])}>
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
                        ? <Button variant="outlined" onClick={_ => completeRequest(r.id, false)}>Mark as Incomplete</Button>
                        : <Button variant="outlined" onClick={_ => completeRequest(r.id, true)}>Mark as Complete</Button>}

                    </div> */}
                    <h4>LOAs</h4>
                    <ul>
                        <li><a href="#">LOA 1.pdf</a></li>
                        <li><a href="#">LOA 2.xls</a></li>
                    </ul>
                </div>
    )
}