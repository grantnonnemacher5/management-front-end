import {useState, useEffect} from "react"
import ValidationChart from "./ValidationChart"
import ValidationAppBar from "./ValidationAppBar"
import axiosAuth from "../../../utils/axiosWithAuth"
import MeterInfo from "../bill/form/MeterInfo"
import ValidationSelector from "./ValidationSelector"
import { TextField } from "@material-ui/core"
 
export default function Validation() {

  const [chartData, setChartData] = useState([])
  const [selectedUam, setSelectedUam] = useState(null)
  const [selectedUamId, setSelectedUamId] = useState(null)
  const [uams, setUams] = useState([])
  const [date, setDate] = useState(new Date(Date.now() - 86400000).toISOString().split('T')[0])

  useEffect(_ => {
    axiosAuth().get(`/admin/textract_bills/validation/uams/${date}`)
    .then(res => {
      console.log(`Res from /admin/textract_bills/validation/billdata/uams`, res)
      setUams(res.data.uams)
      setSelectedUamId(res.data.uams[0].id)
    }).catch(err => console.log(err))
}, [date])


  useEffect(() => {
    if (!selectedUamId) return
    axiosAuth().get(`/admin/textract_bills/validation/billdata/${selectedUamId}`)
      .then(res => {
        console.log(`Res from /admin/textract_bills/validation/billdata/${selectedUamId}`, res)
        setChartData(res.data.billData)
        setSelectedUam(res.data.uam)
      }).catch(err => console.log(err))
  }, [selectedUamId])

  return (
    <div className="validation-container">
      <ValidationAppBar />
      <br />
      <TextField
        id="date-picker"
        label="Select Date"
        type="date"
        defaultValue={date}
        onChange={(e) => setDate(e.target.value)}
        InputLabelProps={{
          shrink: true,
        }}
        style={{ marginBottom: 20, marginLeft: 20 }}
      />
      <ValidationSelector uams={uams} selectedUamId={selectedUamId} setSelectedUamId={setSelectedUamId}/>
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <div>
          <ValidationChart dataRows={chartData} uam={selectedUam} />
        </div>
        {selectedUam && <MeterInfo uam={selectedUam} />}
      </div>
    </div>
  )
}