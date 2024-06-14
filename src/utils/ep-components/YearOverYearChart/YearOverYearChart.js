import React, {useState, useEffect,useContext} from 'react';
import WidgetContext  from '../../../contexts/WidgetContext';
import axiosAuth from "../../axiosWithAuth"
import Loader from "react-loader-spinner";
import { a11yProps } from "../../../components/helpers/a11y";
import YoYDataTable from "./YoyDataGrid"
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
import {FormControl, InputLabel, NativeSelect, Grid, Button, Tabs, Tab } from "@material-ui/core"
import TabPanel from "../../../components/request-emails/TabPanel";

import { abbreviateCommaNumber } from '../../../components/helpers/string-helpers';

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
  interaction: {
    mode: 'x'
  },
  responsive: true,
  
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
    tooltip: {
      mode: 'index',
      intersect: false,
      callbacks: {
        label: function({ dataset, parsed }) {
          console.log({ dataset, parsed });
          const { label = '', measurementUnit = 'kbtus' } = dataset;
          let result = label ? `${label}: ` : '';
          if (parsed.y !== null) {
            result += `${parseInt(parsed.y).toLocaleString()} ${measurementUnit}`;
          }
          return result;
        }
      }
    }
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
            return abbreviateCommaNumber(parseInt(x));
        }
      }
    },
  }     
};

const currencyOptions = {
  scales: {
    y: {
      scaleLabel: {
        display: true,
        labelString: "Total Cost",
      },
      ticks: {
        beginAtZero: true,
        callback: function numberWithCommas(x) {
          return "$" + abbreviateCommaNumber(parseInt(x));
        }
      }
    }
  },
  plugins: {
    tooltip: {
      mode: 'index',
      intersect: false,
      callbacks: {
        label: function(context) {
          console.log(context)
          let label = context.dataset.label || '';
  
          if (label) {
              label += ': ';
          }
          const y = context.parsed.y
          if (y !== null) {
              console.log("Adding context parsed y: ", y)
              const currencyFormattingOptions = { style: 'currency', currency: 'USD' }
              if (y < 1) {
                currencyFormattingOptions.minimumSignificantDigits = 2
                currencyFormattingOptions.maximumSignificantDigits = 3
              } 
              label += new Intl.NumberFormat('en-US', currencyFormattingOptions).format(y);
          }
          return label;
      }
      }
    },
  }
}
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
    const [actualUsageCostPerUnitData, setActualUsageCostPerUnitData] = useState(null)
    const [energyType, setEnergyType] = useState("")
    const [fyStart, setFyStart] = useState(0)
    const [sideNavTabIndex, setSideNavTabIndex] = useState(0)
    const [loadingChart, setLoadingChart] = useState(false)
    const [visibility, setVisibility] = useState(null);
    const [activeOptions, setActiveOptions] = useState(options)
    const [activeData, setActiveData] = useState(null)
    const [costActive, setCostActive] = useState(false)
    useEffect(() => {
      setActiveOptions(() => {
        if (sideNavTabIndex === 0) {
          setActiveData(actualCostData)
          setCostActive(true)
          return {...options, ...currencyOptions, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true, text: `Monthly Cost Year over Year`, font: {size: 30 } }}}
        } else if (sideNavTabIndex === 1) {
          setCostActive(false)
          setActiveData(actualUsageData)
          return {...options, plugins: {...options.plugins, title: { display: true, text: `Monthly Usage Year over Year (${actualUsageData.datasets[0].measurementUnit})`, font: {size: 30 } }}}
        } else if (sideNavTabIndex === 2) {
          setCostActive(true)
          setActiveData(cumulativeCostData)
          return {...options, ...currencyOptions, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true, text: `Cumulative Cost Year over Year`, font: {size: 30 } }}}
        } else if (sideNavTabIndex === 3) {
          setCostActive(false)
          setActiveData(cumulativeUsageData)
          return {...options, plugins: {...options.plugins, title: { display: true, text: `Cumulative Usage Year over Year (${actualUsageData.datasets[0].measurementUnit})`, font: {size: 30 } }}}
        } else if (sideNavTabIndex === 4) {
          setCostActive(true)
          setActiveData(actualUsageCostPerUnitData)
          return {...options, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true,  text: `Monstly Usage Cost Per Unit Year Over Year`, font: {size: 30 } }}}
        } else {
          setActiveData(actualCostData)
          return options
        }
      })
    }, [sideNavTabIndex, cumulativeUsageData])

    const toggleDataset = (index) => {
      setVisibility(visibility.map((v, i) => (i === index ? !v : v)));
    };

    useEffect(_ => {
      if (visibility && !loading) {
        setActualCostData(prevState => ({
          ...prevState, 
          datasets: prevState.datasets.map((ds, index) => ({
            ...ds,
            hidden: !visibility[index]
          })),
        }))
        setActualUsageData(prevState => ({
          ...prevState, 
          datasets: prevState.datasets.map((ds, index) => ({
            ...ds,
            hidden: !visibility[index]
          })),
        }))
        setCumulativeCostData(prevState => ({
          ...prevState, 
          datasets: prevState.datasets.map((ds, index) => ({
            ...ds,
            hidden: !visibility[index]
          })),
        }))
        setCumulativeUsageData(prevState => ({
          ...prevState, 
          datasets: prevState.datasets.map((ds, index) => ({
            ...ds,
            hidden: !visibility[index]
          })),
        }))

      }
    }, [visibility, loading, energyType])

    useEffect(_ => {
      // TODO: build and get Yoy chart data
        axiosAuth().post(`/properties/${propertyId}/yearoveryearchart`, {fy_start_month: fyStart, energy_type_name: energyType})
            .then(r => {
                console.log(r);
                const {labels, cumulativeCostDatasets, actualCostDatasets, actualUsageDatasets, cumulativeUsageDatasets, actualCostPerUnitDatasets, energyTypes, property} = r.data
                let mcds;

                const newVisibility = visibility || actualCostDatasets.map(() => true)

                if (!visibility) {
                  setVisibility(newVisibility)
                }

                setEnergyTypes(energyTypes)
                setProperty(property)
                setActualCostData({
                  labels, 
                  datasets: actualCostDatasets.map((ds, index) => ({
                    ...ds,
                    hidden: !newVisibility[index]
                  })),
                })
                setActualUsageData({
                  labels, 
                  datasets: actualUsageDatasets.map((ds, index) => ({
                    ...ds,
                    hidden: !newVisibility[index]
                  })),
                })
                setActualUsageCostPerUnitData({
                  labels, 
                  datasets: actualCostPerUnitDatasets.map((ds, index) => ({
                    ...ds,
                    hidden: !newVisibility[index]
                  })),
                })
                setCumulativeCostData({
                  labels, 
                  datasets: cumulativeCostDatasets.map((ds, index) => ({
                    ...ds,
                    hidden: !newVisibility[index]
                  })),
                })
                setCumulativeUsageData({
                  labels, 
                  datasets: cumulativeUsageDatasets.map((ds, index) => ({
                    ...ds,
                    hidden: !newVisibility[index]
                  })),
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
                    energyTypes.map(et => <option key={et.name} value={et.name}>{et.display_name}</option>)
                  }
                </NativeSelect>
              </FormControl>
            </div><br></br>
            {actualCostData && actualCostData.datasets && 
              <Grid container style={{justifyContent: 'center'}} spacing={2}>
                {actualCostData.datasets.map((ds, index) => (
                  <Grid item key={ds.label}>
                    <Button variant="contained" onClick={() => toggleDataset(index)} style={{ background: ds.borderColor, borderColor: ds.borderColor, opacity: visibility[index] ? '1' : '.4' }}>
                      {ds.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            }
              {/* <Grid container direction="row" spacing={2}>
                <Grid item xs={6}>
                  <Line options={{...options, ...currencyOptions, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true, text: `Monthly Cost Year over Year` }}}} data={actualCostData} />
                  {actualCostData && <YoYDataTable cost={true} data={actualCostData} />}
                </Grid>
                <Grid item xs={6}>
                  <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Monthly Usage Year over Year` }}}} data={actualUsageData} />
                  {actualUsageData && <YoYDataTable data={actualUsageData} />}
                </Grid>
                <Grid item xs={6}>
                  <Line options={{...options, ...currencyOptions, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true, text: `Cumulative Cost Year over Year` }}}} data={cumulativeCostData} />
                  {cumulativeCostData && <YoYDataTable cost={true} data={cumulativeCostData} />}
                </Grid>
                <Grid item xs={6}>
                  <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Cumulative Usage Year over Year` }}}} data={cumulativeUsageData} />
                  {cumulativeUsageData && <YoYDataTable data={cumulativeUsageData} />}
                </Grid>
              </Grid> */}
            <div class="yoy-flex-nav-container">
              <div class="yoy-side-nav">
                <Tabs   
                  centered 
                  indicatorColor="primary" 
                  value={sideNavTabIndex} 
                  orientation="vertical"
                  onChange={(e, val) => {setLoadingChart(true) ; setSideNavTabIndex(val) ; setTimeout(_ => setLoadingChart(false), 10)}}>
                  <Tab label="Monthly Cost" {...a11yProps(0)} />
                  <Tab label="Monthly Usage" {...a11yProps(1)} />
                  <Tab label="Cumulative Cost" {...a11yProps(2)} />
                  <Tab label="Cumulative Usage" {...a11yProps(3)} />
                  <Tab label="Monthly Usage Cost per Unit" {...a11yProps(4)} />
                </Tabs>

              </div>
              <div class='yoy-content'>
                  <Line options={activeOptions} data={activeData} />
                  {!loadingChart && <YoYDataTable cost={costActive} data={activeData} />}
                {/* <TabPanel value={sideNavTabIndex} index={0}>
                </TabPanel>
                <TabPanel value={sideNavTabIndex} index={1}>
                  <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Monthly Usage Year over Year (${actualUsageData.datasets[0].measurementUnit})`, font: {size: 30 } }}}} data={actualUsageData} />
                  {!loadingChart && actualUsageData && <YoYDataTable data={actualUsageData} />}
                </TabPanel>
                <TabPanel value={sideNavTabIndex} index={2}>
                  <Line options={{...options, ...currencyOptions, plugins: {...options.plugins, ...currencyOptions.plugins, title: { display: true, text: `Cumulative Cost Year over Year`, font: {size: 30 } }}}} data={cumulativeCostData} />
                  {!loadingChart && cumulativeCostData && <YoYDataTable cost={true} data={cumulativeCostData} />}
                </TabPanel>
                <TabPanel value={sideNavTabIndex} index={3}>
                  <Line options={{...options, plugins: {...options.plugins, title: { display: true, text: `Cumulative Usage Year over Year (${actualUsageData.datasets[0].measurementUnit})`, font: {size: 30 } }}}} data={cumulativeUsageData} />
                  {!loadingChart && cumulativeUsageData && <YoYDataTable data={cumulativeUsageData} />}
                </TabPanel> */}
              </div>
            </div>
          </div>
            
      }
    </>
}