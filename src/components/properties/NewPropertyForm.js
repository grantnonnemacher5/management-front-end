import React, {useState} from "react";
import {InputLabel, Select, Grid, TextField, FormControlLabel, Checkbox, Typography, Button} from '@material-ui/core';
import './NewPropertyForm.scss';
import axiosWithAuth from "../../utils/axiosWithAuth";

export default function NewPropertyForm({history}) {
    const [energystarEnabled, setEnergystarEnabled] = useState(false)
    const [esCreds, setEsCreds] = useState({
        energystar_username: "",
        energystar_password: ""
    })
    const [formInfo, setFormInfo] = useState({
        name: "",
        sq_ft: "",
        street1: "",
        city: "",
        state: "",
        zip_code: "",
        tax_id: "",
        number_of_floors: "",
        year_built: "",
        heating_energy_type_id: 2,
        cooling_energy_type_id: 1,
        is_energystar_property: false,
        // energystar_username: "", 
        // figure out energystar password encryption scheme
        primary_construction_type_id: 1,
        primary_use_id: 1
    })

    const handleChange  = e => setFormInfo({ ...formInfo, [e.target.name]: e.target.value })

    const handleEsCredChange = e => setEsCreds({...esCreds, [e.target.name]: e.target.value})
    
    const handleSubmit = e => {
        e.preventDefault();
        console.log(formInfo)
        axiosWithAuth().post(`/properties/create`, formInfo)
        .then(r => history.push('/properties'))
        .catch(err => console.log(err))
    }

    return(
        <div className="add-property-form-container">
            <Typography variant='h5' style={{margin: 10}}>
            Add a Property
            </Typography>
            <form onSubmit={handleSubmit} className='add-property-form' noValidate>
                <TextField
                    variant="outlined"
                    margin="normal"
                    fullWidth
                    name="name"
                    label="Property Name"
                    id="property_name"
                    value={formInfo.name}
                    onChange={handleChange}
                    autoComplete="current-password"
                    autoFocus
                />
                <TextField
                    variant="outlined"
                    margin="normal"
                
                    fullWidth
                    name="street1"
                    label="Street Address"
                    id="property_street1"
                    value={formInfo.street1}
                    onChange={handleChange}
                    autoComplete="current-password"
                    
                />
                <Grid container spacing={4}>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="city"
                            label="City"
                            id="property_city"
                            value={formInfo.city}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="state"
                            label="State"
                            id="property_state"
                            value={formInfo.state}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="zip_code"
                            label="Zip"
                            id="property_zip_code"
                            value={formInfo.zip_code}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>
                </Grid>
                <Grid container spacing={3}>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="tax_id"
                            label="Tax ID"
                            id="property_tax_id"
                            value={formInfo.tax_id}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="sq_ft"
                            type="number"
                            label="Square Footage"
                            id="property_sq_ft"
                            value={formInfo.sq_ft}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                            fullWidth
                            name="year_built"
                            type="number"
                            label="Year Built"
                            id="property_year_built"
                            value={formInfo.year_built}
                            onChange={handleChange}
                            autoComplete="current-password"
                            min={1800}
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="number_of_floors"
                            type="number"
                            label="Number of Floors"
                            id="property_number_of_floors"
                            value={formInfo.number_of_floors}
                            onChange={handleChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>

                </Grid>
                <Grid container spacing={4}>
                    <Grid item xs>
                        <InputLabel id="primary-use-type-select-label">Primary Use</InputLabel>
                        <Select
                            variant='outlined' 
                            labelid="primary-use-type-select-label"
                            id="primary-use-type-select"
                            fullWidth
                            value={formInfo.primary_use_id}>
                            <option value="1">Education</option>
                        </Select>
                    </Grid>
                    <Grid item xs>
                        <InputLabel id="primary-construction-type-select-label">Primary Construction Type</InputLabel>
                        <Select
                            variant='outlined' 
                            labelid="primary-construction-type-select-label"
                            id="primary-construction-type-select"
                            fullWidth
                            value={formInfo.primary_construction_type_id}>
                            <option value="1">Brick/Mortar</option>
                        </Select>
                    </Grid>
                    <Grid item xs>
                        <InputLabel id="heating-energy-type-select-label">Heating Energy Type</InputLabel>
                        <Select
                            variant='outlined' 
                            labelid="heating-energy-type-select-label"
                            id="heating-energy-type-select"
                            fullWidth
                            value={formInfo.heating_energy_type_id}>
                            <option value="2">Gas</option>
                        </Select>
                    </Grid>
                    <Grid item xs>
                        <InputLabel id="cooling-energy-type-select-label">Cooling Energy Type</InputLabel>
                        <Select
                            variant='outlined'
                            labelid="cooling-energy-type-select-label"
                            id="cooling-energy-type-select"
                            fullWidth
                            value={formInfo.primary_construction_type_id}>
                            <option value="1">Electric</option>
                        </Select>
                    </Grid>
                </Grid>
                <Grid container spacing={4}>
                <Grid item xs>
                    <FormControlLabel 
                    control={<Checkbox
                        variant='outlined'
                        labelid="cooling-energy-type-select-label"
                        id="cooling-energy-type-select"
                        onChange={_ => setEnergystarEnabled(!energystarEnabled)}
                        checked={energystarEnabled} />}
                    label="Enable ENERGY STAR"
                    id="cooling-energy-type-select-label">ENERGY STAR Enabled</FormControlLabel>
                    
                    
                </Grid>
                </Grid>
                {energystarEnabled && 
                <Grid container spacing={4}>
                     <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                            fullWidth
                            name="energystar_username"
                            label="ENERGY STAR username"
                            id="property_energystar_username"
                            value={esCreds.energystar_username}
                            onChange={handleEsCredChange}
                            autoComplete="current-password"
                            min={1800}
                        />
                    </Grid>
                    <Grid item xs>
                        <TextField
                            variant="outlined"
                            margin="normal"
                        
                            fullWidth
                            name="energystar_password"
                            label="Energystar Password"
                            id="property_energystar_password"
                            value={esCreds.energystar_password}
                            onChange={handleEsCredChange}
                            autoComplete="current-password"
                            
                        />
                    </Grid>

                </Grid>}

                <Button
                    className="save-property-button" 
                    type="submit"
                    variant='contained'>
                        Submit
                </Button>
            </form>
        </div>
    )
}