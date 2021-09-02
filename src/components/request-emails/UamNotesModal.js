import {TextField, Modal, Typography, Dialog, Button, Divider} from "@material-ui/core"
import {useContext, useState, useEffect} from 'react'
import RequestListContext from "../../contexts/RequestListContext";
import axiosAuth from "../../utils/axiosWithAuth";
import { getFormattedDate } from "../helpers/date-helpers";
import Loader from "react-loader-spinner";

export default function UamNotesModal({setOpenSnackbar, openModal, request, handleClose}) {
    const [newNote, setNewNote] = useState("")
    const [loading, setLoading] = useState(false)
    const [notes, setNotes] = useState([])
    const [editingNote, setEditingNote] = useState(null)


    const handleCreateNote = e => {
        e.preventDefault()
        if (!newNote) return
        const {utility_account_meter_id} = request;
        axiosAuth().post(`/admin/utility_account_meter_notes/`, {utility_account_meter_id, content: newNote})
            .then(r => {
                setNotes([...notes, r.data.note])
                setNewNote("")
            })
            .catch(err => console.log(err))
    }

    const handleDelete = note_id => {
        if (window.confirm("Are you sure you want to delete?")) {
            axiosAuth().delete(`/admin/utility_account_meter_notes/${note_id}`)
            .then(r => {
                console.log(r)
                setNotes(notes.filter(n => n.id !== note_id))
            })
            .catch(console.error)
        }
    }

    const handleSave = _ => {
        console.log(editingNote)
        const editingNoteId = editingNote.id
        axiosAuth().put(`/admin/utility_account_meter_notes/`, editingNote)
        .then(r => {
            console.log(r)
            setEditingNote(null)
            setNotes([...notes.filter(n => n.id !== editingNoteId), r.data.newNote])
        })
        .catch(console.log)
    }

    useEffect(_ => {
        
        if (request) {
            setNotes([])
            axiosAuth().get(`/admin/utility_account_meter_notes/${request.utility_account_meter_id}`)
            .then(r => {console.log(r) ; setNotes(r.data.notes)})
            .catch(err => console.log(err))
        }
    }, [request])

    useEffect(_ => console.log(notes), [notes])

    const EditDeleteButtonPair = ({n}) => {
        return (
            <>
                <Button onClick={_ => setEditingNote(n)}>Edit</Button> 
                <Button onClick={_ => handleDelete(n.id)}>Delete</Button>
            </>
        )
    }

    return (
        <Dialog maxWidth={960} open={openModal} onClose={handleClose}>
            <div style={{width: 960, height: '60vh', padding: 10}}>
                <form className="add-note-widget" onSubmit={handleCreateNote}>
                    <TextField
                        style={{margin: 0}}
                        multiline
                        rows={1}
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="name"
                        label="Add Note +"
                        name="name"
                        value={newNote}
                        onChange={e => setNewNote(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                    <Button disabled={!newNote} variant='contained' type="submit">Create Note +</Button>
                </form>
                <div className="uam-notes-list">
                    {!!notes.length 
                    ? notes.sort((a,b) => b.id-a.id ).map(n => {
                        return <>
                            <div>
                                <Typography style={{display: 'block', marginBottom: 10}} variant="p" color='textSecondary'>
                                    {getFormattedDate(n.created_at)} 
                                </Typography>
                                {
                                    editingNote && editingNote.id === n.id
                                    ?   <TextField
                                    style={{margin: 0}}
                                    multiline
                                    rows={3}
                                    variant="outlined"
                                    margin="normal"
                                    required
                                    fullWidth
                                    id="name"
                                    label="Edit Note"
                                    name="name"
                                    value={editingNote.content}
                                    onChange={e => setEditingNote({...editingNote, content: (e.target.value)})}
                                    InputLabelProps={{ shrink: true }}
                                />
                                    : <Typography variant="h5">
                                        {n.content}
                                    </Typography>

                                }
                                {
                                    !editingNote
                                    ? <EditDeleteButtonPair n={n} />
                                    : editingNote.id !== n.id
                                            ? <EditDeleteButtonPair n={n} />
                                            : <Button onClick={handleSave}>Save Changes</Button>
                                }
                                
                            </div>
                            <Divider style={{marginBottom: 10}} />
                        </>
                    })
                    : <Loader
                        style={{marginLeft: 5, opacity: loading ? 1 : 0}}
                        type="Oval"
                        color="orange"
                        height={40}
                        width={40} />
                    }

                </div>

                <div style={{display: 'flex' }}>
                    <Button variant="outlined" onClick={handleClose}>Close</Button>
   
                </div>
            </div>
        </Dialog>
    )
}