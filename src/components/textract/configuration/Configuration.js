import {Tooltip, Button, FormControlLabel, FormGroup, Switch, Typography, TextField, IconButton, Select, MenuItem} from "@material-ui/core"
import {useState, useContext} from "react";
import axiosAuth from "../../../utils/axiosWithAuth";
import TextractContext from "../../../contexts/TextractContext"
import Queries from "./Queries"
import {HelpOutline} from '@material-ui/icons';
import InvoyageTooltip from "../bill/InvoyageTooltip";

export default function Configuration() {
  const {CONFIGURATION_BASE, snackbar, setSnackbar, selectedConfiguration, setSelectedConfiguration, configurations, setConfigurations, groupedConfigurations, utilityCompanies} = useContext(TextractContext)


  const handleQueryChange = e => {
    const { name, value } = e.target;
    const [changedProperty, changedQueryId] = name.split("-")



    setSelectedConfiguration(prevState => {
      const changedQuery = prevState.queries.find(q => `${q.id}` === changedQueryId)
      
      return {
        ...prevState,
        queries: [...prevState.queries.filter(q => `${q.id}` != changedQuery.id), {
          ...changedQuery,
          [changedProperty]: value,
          changed: true
        }].sort((a,b) => a.id - b.id)
      }
    })
  }
  const handleSave = config => {
    axiosAuth().post(`/admin/textract_configurations/${config.id}/save`, config)
    .then(r => {
      setSnackbar({message: "Saved configuration", severity: "success" })
      setConfigurations(prevState => [
        ...prevState.filter(c => c.id != config.id),
        selectedConfiguration
      ])
    }).catch(err => {
      setSnackbar({message: "Failed to save configuration", severity: "error"})
    })
  }

  const handleSwitchToggle = e => {
    setSelectedConfiguration(prevState => ({
      ...prevState,
      [e.target.name]: e.target.checked
    }))
  }

  const handleNewQuery = config => {
    axiosAuth().post(`/admin/textract_configurations/${config.id}/queries/new`)
      .then(r => {
        setSelectedConfiguration(prevState => ({
          ...prevState,
          queries: [...prevState.queries, r.data.query]
        }))
      }).catch(err => console.log(err))
  }
  
  const handleConfigChange = e => {
    setSelectedConfiguration(prevState => ({
      ...prevState,
      [e.target.name]: e.target.value
    }))
  }
  const handleConfigSelect = (e) => {
    axiosAuth().get("/admin/textract_configurations/" + e.target.value).then(r => {
      setSelectedConfiguration(r.data.configuration)
    })
  }
  const handleNewConfiguration = _ => {

    axiosAuth().post(`/admin/textract_configurations/new`, CONFIGURATION_BASE)
      .then(r => {
        setConfigurations(prevState => [...prevState, r.data.configuration])
        setSelectedConfiguration({...r.data.configuration, queries: [] } )
      })
      .catch(console.error)
  }
  return (
    <div>
      <Typography variant="h4">Manage Configuration&nbsp;
      <InvoyageTooltip title="Update a query configuration to extract any data that's not captured in the provided Tables. For example, usage or demand that aren't correctly parsed in tables." arrow>
        <IconButton color='primary'>
          <HelpOutline />
        </IconButton>
      </InvoyageTooltip>
      <Select
        value={selectedConfiguration && selectedConfiguration.id}
        variant="outlined"
        onChange={handleConfigSelect}
      >
        {groupedConfigurations}
      </Select>
      <Button onClick={handleNewConfiguration}>Create New +</Button> 
      
      </Typography> 
      <div style={{display: 'flex', justifyContent: 'center'}} >
        <TextField
            InputLabelProps={{ shrink: true }}
            style={{width: 500, marginRight: 20}}
            margin="normal"
            id="name"
            label="Name"
            name="name"
            disabled={selectedConfiguration.name == "Invoice Metadata"}
            value={selectedConfiguration.name || ""}
            onChange={handleConfigChange}
        />
        {selectedConfiguration.name != "Invoice Metadata" && 
          <Select
            value={selectedConfiguration && selectedConfiguration.utility_company_id}
            variant="outlined"
            margin="normal"
            style={{width: 500, marginRight: 20, height: 56, marginTop: 16}}
            onChange={handleConfigChange}
            name="utility_company_id"
          >
            {utilityCompanies.sort((a,b) => a.name.localeCompare(b.name)).map(uc => <MenuItem key={uc.id} value={uc.id}>{uc.name}</MenuItem>)}
          </Select>
        }
        <FormGroup>
          <FormControlLabel control={<Switch
            name="use_forms"
            checked={selectedConfiguration.use_forms}
            onChange={handleSwitchToggle}
            />} label="Forms" />
          <FormControlLabel control={<Switch 
            name="use_tables"
            checked={selectedConfiguration.use_tables}
            onChange={handleSwitchToggle}
            />} label="Tables" />
          <FormControlLabel control={<Switch 
            name="use_expense"
            checked={selectedConfiguration.use_expense}
            onChange={handleSwitchToggle}
          />} label="Expenses" />
          <FormControlLabel control={<Switch
            name="use_queries"
            checked={selectedConfiguration.use_queries}
            onChange={handleSwitchToggle}
            />} label="Queries" />
        </FormGroup>
      </div>
      <Queries handleNewQuery={handleNewQuery} handleQueryChange={handleQueryChange} queries={selectedConfiguration.queries} />
      {/* basic config form */}

      <Button variant="contained" onClick={_ => handleSave(selectedConfiguration)}>Save Configuration</Button>


    </div>
  )
}