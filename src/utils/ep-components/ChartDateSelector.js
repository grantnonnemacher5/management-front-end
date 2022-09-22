import {TextField, Button} from "@material-ui/core"

export default function ChartDateSelector({timeFormData, setTimeFormData, getChartData}) {
    const handleTimeSubmit = (e, formData) => {
        e.preventDefault()
        console.log(formData)
        getChartData(formData)
    }

    const handleTimeFormChange = e => {
        setTimeFormData({
            ...timeFormData,
            [e.target.name]: new Date(e.target.value)
        })
    }
    return <form id="chart-date-selector-form">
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
        <Button 
            type="submit"
            variant="contained"
            onClick={e => handleTimeSubmit(e,timeFormData)}
        >Load Chart Data</Button>
    </form>
}