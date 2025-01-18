import { useState, useEffect } from "react";
import ValidationChart from "./ValidationChart";
import ValidationAppBar from "./ValidationAppBar";
import axiosAuth from "../../../utils/axiosWithAuth";
import MeterInfo from "../bill/form/MeterInfo";
import ValidationSelector from "./ValidationSelector";
import { TextField, Slider, Typography, Grid} from "@material-ui/core";

export default function Validation() {
  const [chartData, setChartData] = useState([]);
  const [selectedUam, setSelectedUam] = useState(null);
  const [selectedUamId, setSelectedUamId] = useState(null);
  const [uams, setUams] = useState([]);
  const [date, setDate] = useState(
    new Date(Date.now() - 86400000).toISOString().split("T")[0]
  );

  // Fetch list of UAMs based on selected date
  useEffect(() => {
    axiosAuth()
      .get(`/admin/textract_bills/validation/uams/${date}`)
      .then((res) => {
        console.log("Res from /admin/textract_bills/validation/billdata/uams", res);
        setUams(res.data.uams);
        if (res.data.uams && res.data.uams.length > 0) {
          setSelectedUamId(res.data.uams[0].id);
        } else {
          setSelectedUamId(null);
        }
      })
      .catch((err) => console.log(err));
  }, [date]);

  // Fetch chart data & selected UAM details
  useEffect(() => {
    if (!selectedUamId) {
      setChartData([]);
      setSelectedUam(null);
      return;
    }
    axiosAuth()
      .get(`/admin/textract_bills/validation/billdata/${selectedUamId}`)
      .then((res) => {
        console.log(`Res from /admin/textract_bills/validation/billdata/${selectedUamId}`, res);
        setChartData(res.data.billData);
        setSelectedUam(res.data.uam);
      })
      .catch((err) => console.log(err));
  }, [selectedUamId]);

  // Current index in the uams array
  const currentIndex = uams.findIndex((uam) => uam.id === selectedUamId);
  const totalUams = uams.length;

  // Handler for Slider change
  const handleSliderChange = (event, newIndex) => {
    setSelectedUamId(uams[newIndex].id);
  };

  return (
    <div className="validation-container">
      <ValidationAppBar />
      <br />
      <Grid container spacing={2} alignItems="center" justifyContent='space-around' style={{ marginBottom: 20, marginLeft: 20 }}>
        <Grid item>
          <TextField
            id="date-picker"
            label="Date Processed"
            type="date"
            defaultValue={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>
        <Grid item>
          <ValidationSelector
            uams={uams}
            selectedUamId={selectedUamId}
            setSelectedUamId={setSelectedUamId}
          />
        </Grid>
        <Grid item xs={3} style={{ textAlign: "center", opacity: totalUams > 0 && currentIndex >= 0 ? 1 : 0}}>
          <Typography variant="body1" gutterBottom>
            Viewing UAM {currentIndex + 1} of {totalUams}
          </Typography>
          <Slider
            value={currentIndex + 1}
            onChange={(event, value) => handleSliderChange(event, value - 1)}
            step={1}
            min={1}
            max={totalUams}
            valueLabelDisplay="auto"
          />
        </Grid>
      </Grid>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <div>
          <ValidationChart dataRows={chartData} uam={selectedUam} />
        </div>
        {selectedUam && <MeterInfo uam={selectedUam} />}
      </div>
    </div>
  );
}
