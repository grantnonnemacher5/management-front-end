import {useState, useContext, useEffect} from "react";
import { TextField, Select, MenuItem, Typography, Button, Autocomplete } from "@material-ui/core";
import axiosAuth from "../../../utils/axiosWithAuth";
import TextractContext from "../../../contexts/TextractContext";

export default ({}) => {
  const [promptNotes, setPromptNotes] = useState([])
  const {utilityCompanies, setSnackbar} = useContext(TextractContext)
  const [selectedNote, setSelectedNote] = useState(null)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const handleChange = e => setSelectedNote({...selectedNote, [e.target.name]: e.target.value})
  useEffect(_ => {
    if (!selectedNote) return
    setSelectedCompany(utilityCompanies.find(company => company.id === selectedNote.attachable_id))

  }, [selectedNote, utilityCompanies])
  useEffect(_ => {
    axiosAuth().get("/admin/textract_bills/prompts")
      .then(r => {
        setPromptNotes(r.data)
        setSelectedNote(r.data[0] || null)
      })
      .catch(err => console.log(err.response))
  }, [])

  const handleSave = _ => {
    axiosAuth().put("/admin/textract_bills/prompts", selectedNote)
      .then(r => {
        setPromptNotes(r.data)
        setSnackbar({message: "Saved Prompt", severity: "success" })
      })
      .catch(console.error)
  }

  const handleNoteChange = e => setSelectedNote(promptNotes.find(pn => pn.id == e.target.value))

  const handleNewNote = _ => {
    axiosAuth().post("/admin/textract_bills/prompts/new")
    .then(r => {
      setPromptNotes([...promptNotes, r.data])
      setSelectedNote(r.data)
    }).catch(err => console.log(err.response))
  }

  const handleCompanyChange = (e, newValue) => {
    console.log("newValue", newValue)
    console.log({
      ...selectedNote,
      attachable_type: "utility_company",
      attachable_id: newValue.id
    })
    setSelectedNote({
      ...selectedNote,
      attachable_type: "utility_company",
      attachable_id: newValue.id
    })
  }
  return (
    <div className="prompt-notes-editor">
      <Typography variant='h2'>Prompt Notes</Typography> 
      <Button onClick={handleNewNote}>Create New Notes +</Button>
      <Select
        label="Saved Prompt Notes"
        value={selectedNote && selectedNote.id}
        variant="outlined"
        onChange={handleNoteChange}
      >
        {promptNotes.map(pn => <MenuItem key={pn.id} value={pn.id}>{pn.name}</MenuItem>)}
      </Select>
      {selectedNote && 
        <div className="note-form">
          <TextField
            value={selectedNote.name}
            label="Title"
            onChange={handleChange}
            name="name"
          />
          <TextField
            value={selectedNote.prompt_notes}
            label="Edit Notes"
            onChange={handleChange}
            name="prompt_notes"
            multiline
            rows={5}
          />
          <Autocomplete
            options={utilityCompanies}
            value={selectedCompany}
            onChange={handleCompanyChange}
            getOptionLabel={(option) => {console.log(option); return option.name}}
            style={{ width: 300 }}
            renderInput={(params) => <TextField {...params} label="Utility" variant="outlined" />}

          /> 
          <Button variant="contained" onClick={handleSave}>Save</Button>
        </div>
      }
    </div>
  )
}