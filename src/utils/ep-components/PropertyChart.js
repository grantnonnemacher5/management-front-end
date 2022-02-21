import React, {useState, useEffect,useContext} from 'react';
import WidgetContext  from '../../contexts/WidgetContext';
import axiosAuth from "../axiosWithAuth"
import Loader from "react-loader-spinner"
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

export const options = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: 'Property Details',
    },
  },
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

export default function App() {
    const {selectedProperties} = useContext(WidgetContext)

    const [data, setData] = useState(INITIAL_DATA)
    useEffect(_ => {
        axiosAuth().get(`/properties/${selectedProperties[0]}/monthly`)
            .then(r => {
                const property = r.data.property;
                const mcds = property.property_aggregated_monthly_data.filter(mcd => mcd.month_complete)
                const newData = {
                    labels: mcds.map(mcd => {
                        const [year, month, day] = mcd.effective_month.split("T")[0].split("-")
                        return `${month}/${year}`
                    }),
                    datasets: [
                        {
                            label: property.name,
                            data: mcds.map(mcd => mcd.total_cost),
                            borderColor: "#ff0000",
                            backgroundColor: 'rgba(255, 99, 132, 0.5)',
                        }
                    ]
                }
                setData(newData)
            })
            .catch(console.error)
    }, [])
  return <>
        {data.initial
            ? <Loader
            type="Oval"
            color="orange"
            height={40}
            width={40} />
            : <Line options={options} data={data} />
        }
    </>
}