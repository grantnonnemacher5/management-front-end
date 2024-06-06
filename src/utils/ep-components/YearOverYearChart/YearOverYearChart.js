import React, {useState, useEffect,useContext} from 'react';
import WidgetContext  from '../../../contexts/WidgetContext';
import axiosAuth from "../../axiosWithAuth"
import Loader from "react-loader-spinner";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {FormControl, InputLabel, NativeSelect, Grid} from "@material-ui/core"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export const options = {
  responsive: true,
  tooltips: {
    mode: 'index',
    intersect: false,
    callbacks: {
      // You can add additional tooltip callbacks here if needed
    }
  },
  hover: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: {
      position: 'top',
      display: false,
    },
    title: {
      display: true,
      text: 'Property Details',
    },
  },
  scales: {
    y: {
        scaleLabel: {
            display: true,
            labelString: 'Total kbtu'
        },
      ticks: {
          beginAtZero: true,
          callback: function numberWithCommas(x) {
            return parseInt(x).toLocaleString() + " kbtu";
        }
      }
    },
  }     
};
// labels are all the months
const labels = ['INITIAL'];

export const INITIAL_DATA = {
  labels,
  initial: true,
  datasets: [
    {
      label: 'Dataset 1',
      data: [22,33,44,55,66,77,88],
      borderColor: 'rgb(255, 99, 132)',
      backgroundColor: 'rgba(255, 99, 132, 0.5)',
    }
  ],
};

export default function YearOverYearChart({propertyId}) {
    const {selectedProperties, modeString} = useContext(WidgetContext)
    const [property, setProperty] = useState(null)
    const [energyTypes, setEnergyTypes] = useState([])
    const [loading, setLoading] = useState(true)
    const [actualCostData, setActualCostData] = useState(null)
    const [actualUsageData, setActualUsageData] = useState(null)
    const [cumulativeUsageData, setCumulativeUsageData] = useState(null)
    const [cumulativeCostData, setCumulativeCostData] = useState(null)
    const [energyType, setEnergyType] = useState("")
    const [fyStart, setFyStart] = useState(0)
    useEffect(_ => {
      // TODO: build and get Yoy chart data
        axiosAuth().post(`/properties/${propertyId}/yearoveryearchart`, {fy_start_month: fyStart, energy_type_name: energyType})
            .then(r => {
                console.log(r);
                const {labels, cumulativeCostDataset, actualCostDataset, actualUsageDataset, cumulativeUsageDataset, energyTypes, property} = r.data
                let mcds;

                setEnergyTypes(energyTypes)
                setProperty(property)
                setActualCostData({
                  labels, 
                  datasets: actualCostDataset
                })
                setActualUsageData({
                  labels, 
                  datasets: actualUsageDataset
                })
                setCumulativeCostData({
                  labels, 
                  datasets: cumulativeCostDataset
                })
                setCumulativeUsageData({
                  labels, 
                  datasets: cumulativeUsageDataset
                })

                setLoading(false)

            })
            .catch(console.error)
    }, [fyStart, energyType])
  return <>
      {console.log(options)}
      {loading
          ? <Loader
          type="Oval"
          color="orange"
          height={40}
          width={40} />
          : 
          <div>
            {property && <h1 align='center'>{property.name}</h1>}
            <div className="filter-form">
              <FormControl>
                <InputLabel shrink htmlFor="energy-type-select">Fiscal Period</InputLabel>
                <NativeSelect
                  label="Fiscal Period"
                  value={fyStart}
                  onChange={e => setFyStart(e.target.value)}
                >
                  <option value={0}>January-December</option>
                  <option value={1}>February-January</option>
                  <option value={2}>March-February</option>
                  <option value={3}>April-March</option>
                  <option value={4}>May-April</option>
                  <option value={5}>June-May</option>
                  <option value={6}>July-June</option>
                  <option value={7}>August-July</option>
                  <option value={8}>September-August</option>
                  <option value={9}>October-September</option>
                  <option value={10}>November-October</option>
                  <option value={11}>December-November</option>
                </NativeSelect>
              </FormControl>
              <FormControl>
                <InputLabel shrink htmlFor="energy-type-select">Energy Type</InputLabel>
                <NativeSelect
                  value={energyType}
                  onChange={e => setEnergyType(e.target.value)}
                  inputProps={{
                    name: 'energyType',
                    id: 'energy-type-select',
                  }}
                >
                  <option value="">All</option>
                  {
                    energyTypes.map(et => <option value={et.name}>{et.display_name}</option>)
                  }
                </NativeSelect>
              </FormControl>
            </div>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Monthly Cost Year over Year` }}}} data={actualCostData} />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Monthly Usage Year over Year` }}}} data={actualUsageData} />
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Cumulative Cost Year over Year` }}}} data={cumulativeCostData} />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Cumulative Usage Year over Year` }}}} data={cumulativeUsageData} />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </div>
            
      }
    </>
}