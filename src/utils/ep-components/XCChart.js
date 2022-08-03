import React, {useState, useEffect,useContext} from 'react';
import WidgetContext  from '../../contexts/WidgetContext';
import axiosAuth from "../axiosWithAuth"
import Loader from "react-loader-spinner"
import moment from 'moment'
import {co2Data} from "./co2.js"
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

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

const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'CO2',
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

export default function App() {
    const {selectedProperties, modeString} = useContext(WidgetContext)
    const [propertyName, setPropertyName] = useState('')

    const colors = [ "#f4a717", "#ff0000", "#00ff00", "#0000ff", "0ff00f0", "#ffff00", "#00ffff", "#ff00ff"]

    const [data, setData] = useState(INITIAL_DATA)
    useEffect(_ => {
        axiosAuth().get(`/dynamo/co2`)
            .then(r => {
            // const r = co2Data
                console.log(r)
                let dataset = {
                    label: "Co2 in EP Office",
                    data: r.data.dynamoData.sort((a,b) => a.sample_time - b.sample_time).map(i => {
                        return {
                            x: i.sample_time,
                            y: i.device_data.co2_ppm
                        }
                    })
                }

                console.log(dataset)

                const newData = {
                    labels: dataset.data.map(d => moment(d.x).format('LT')),
                    datasets: [dataset],
                }
                setData(newData)
            })
            .catch(console.error)
    }, [modeString])
  return <>
    {console.log(options)}
        {data.initial
            ? <Loader
            type="Oval"
            color="orange"
            height={40}
            width={40} />
            : <Line data={data} />
        }
    </>
}