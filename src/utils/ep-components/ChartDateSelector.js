import {TextField, Button, Select, MenuItem} from "@material-ui/core"
import {useEffect} from "react"
import moment from 'moment'
import Loader from "react-loader-spinner"

export default function ChartDateSelector({loadingChart, timeFormData, setTimeFormData, getChartData}) {
    const handleTimeSubmit = (e, formData) => {
        e.preventDefault()
        console.log(formData)
        getChartData(formData)
    }

    const handleTimeFormChange = e => {
        var date = e.target.value
        setTimeFormData({
            ...timeFormData,
            [e.target.name]: moment(date).subtract(5,"hours")
        })
    }

    const handleDurationChange = e => {
        setTimeFormData({...timeFormData, normalize_by: e.target.value})
    } 

    

    return <form id="chart-date-selector-form" style={{margin: "12px 0px 0px 0px", display: 'flex', justifyContent: "center"}}>
         <div style={{width: 40}}></div>
            
        <TextField
            id="datetime-local-start"
            label="Start"
            type="datetime-local"
            name="start_date"
            defaultValue={timeFormData.start_date.toISOString().slice(0,16)}
            onChange={handleTimeFormChange}
            InputLabelProps={{
                shrink: true,
            }}
            />
        <TextField
            style={{marginLeft: 10}}
            id="datetime-local-start"
            label="End"
            type="datetime-local"
            name="end_date"
            defaultValue={timeFormData.end_date.toISOString().slice(0,16)}
            onChange={handleTimeFormChange}
            InputLabelProps={{
                shrink: true,
            }}
        />
        <TextField select label="Interval" 
            style={{marginLeft: 10, width: 130}} 
            value={timeFormData.normalize_by} 
            onChange={handleDurationChange}>
            <MenuItem value={60}>1 Minute</MenuItem>
            <MenuItem value={300}>5 Minutes</MenuItem>
            <MenuItem value={900}>15 Minutes</MenuItem>
            <MenuItem value={1800}>30 Minutes</MenuItem>
            <MenuItem value={3600}>1 Hour</MenuItem>
            <MenuItem value={7200}>2 Hours</MenuItem>
            <MenuItem value={14400}>4 Hours</MenuItem>
            <MenuItem value={28800}>8 Hours</MenuItem>
            <MenuItem value={43200}>12 Hours</MenuItem>
            <MenuItem value={86400}>24 Hours</MenuItem>
        </TextField>
        <Button 
            disabled={loadingChart || timeFormData.start_date > timeFormData.end_date}
            style={{marginLeft: 10}}
            type="submit"
            variant="contained"
            onClick={e => handleTimeSubmit(e,timeFormData)}
        >Reload Chart</Button>
        <Loader
            type="ThreeDots"
            color="orange"
            style={{marginTop: '7px', transition: '.4s', marginLeft: '10px', opacity: loadingChart ? '1' : '0' }}
            height={40}
            width={40} 
        />
    </form>
}