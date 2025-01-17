import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { Card, CardContent, Typography } from '@material-ui/core';
import { Line } from 'react-chartjs-2';

// MUI v4 makeStyles
const useStyles = makeStyles((theme) => ({
  root: {
    margin: theme.spacing(2),
    padding: theme.spacing(2),
    maxWidth: 2000,
    minWidth: 1600
  },
}));

const getDateRange= row => {
  const startDate = new Date(row.start_date).toLocaleDateString('en-US');
  const endDate = new Date(row.end_date).toLocaleDateString('en-US');
  return `${startDate}-${endDate}`;
}

export default function ValidationChart({ dataRows = [], uam }) {
  const classes = useStyles();

  // We gon pick out all the relevant cost columns (plus usage_amount + demand_amount).
  // You can adjust or add more columns if you want to chart them too.
  const columns = [
    'usage_cost',
    'demand_cost',
    'tax_cost',
    'other_applied_cost',
    'other_unapplied_cost',
    'interim_rate_cost',
    'service_cost',
    'total_invoice_cost',
    'usage_amount',
    'demand_amount',
  ];

  // These gon be our x-axis labels (one label per row).
  const labels = dataRows.map(getDateRange);

  // Now we build each dataset. 
  // We'll do a lil color rotation so each dataset stand out.
  const datasets = columns.map((col, idx) => ({
    label: col,
    data: dataRows.map((row) => row[col] ?? 0),
    backgroundColor: `hsl(${(idx * 30) % 360}, 70%, 50%)`,
    borderColor:  `hsl(${(idx * 30) % 360}, 70%, 50%)`,
    // if you want border or other styling, throw it here
    borderWidth: 1,
    yAxisID: idx === 8 ? 'y1' : idx === 9 ? "y2" : 'y'  // Use 'y1' for datasets[8], 'y' for all others
  }));

  const chartData = {
    labels,
    datasets,
    dataRows
  };

  function externalTooltipHandler(context) {
    const { chart, tooltip } = context;
    const dataRows = chart.options.plugins.customData.dataRows;
  
    // 1. Get or create tooltip element in the DOM
    let tooltipEl = document.getElementById('chartjs-tooltip');
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'chartjs-tooltip';
      tooltipEl.style.backgroundColor = 'white';
      tooltipEl.style.border = '1px solid #bbb';
      tooltipEl.style.borderRadius = '4px';
      tooltipEl.style.padding = '10px';
      tooltipEl.style.position = 'absolute';
      tooltipEl.style.pointerEvents = 'auto';  // allow clicking
      tooltipEl.style.zIndex = '9999';
      document.body.appendChild(tooltipEl);
    }  
  
    // Hide if no tooltip
    if (tooltip.opacity === 0 || !tooltip.dataPoints || !tooltip.dataPoints.length) {
      tooltipEl.style.opacity = 0;
      console.log("No dataPoints");
      return;
    }
  
    // 2. Find the hovered data index and row
    const dataIndex = tooltip.dataPoints[0].dataIndex;
    if (!dataRows || !dataRows[dataIndex]) {
      tooltipEl.style.opacity = 0;
      console.log("No datarows");
      return;
    }
    const row = dataRows[dataIndex];
    if (!row) return; // safety check
  
    // 3. Build the same URL as your onClick
    const url = `${process.env.REACT_APP_EP_BASE_URL}/admin/utility_accounts/${row.utility_account_id}/utility_bills/new?edit_bill_id=${row.utility_bill_id}`;
  
    // 4. Gather the relevant info to show (invoice date at the top)
    const invoiceDate = row.bill_invoice_date 
      ? new Date(row.bill_invoice_date).toLocaleDateString('en-US') 
      : '(No invoice date)';
  
    // 5. Generate markup for all datasets
    let tooltipContent = `<div style="font-weight: bold; margin-bottom: 4px;">Utility Bill #${row.utility_bill_id}</div>`;
    tooltipContent += `<div style="font-weight: bold; margin-bottom: 4px;">Invoiced ${invoiceDate}</div>`;

    const dateRange = getDateRange(row)

    tooltipContent += `<div style="margin-bottom: 4px;">${dateRange}</div>`;
  
    // Loop through all datasets for this point
    tooltip.dataPoints.forEach((dataPoint, index) => {
      const dataset = chart.data.datasets[dataPoint.datasetIndex];
      let labelStr = dataset.label ? ` ${dataset.label}: ` : '';
  
      if (dataset.label === 'usage_amount') {
        labelStr += `${parseFloat(dataPoint.parsed.y).toFixed(4).toLocaleString()} ${row["Measurement Unit"] ?? 'kBtus'}`;
      } else if (dataset.label === 'demand_amount' && dataPoint.parsed.y) {
        labelStr += `${parseFloat(dataPoint.parsed.y).toFixed(4).toLocaleString()} kW`;
      } else {
        labelStr += `$${parseFloat(dataPoint.parsed.y).toFixed(2).toLocaleString()}`;
      }
  
      tooltipContent += `<div>${labelStr}</div>`;
    });
  
    // Add link to open bill
    // tooltipContent += `<div style="margin-top: 8px;"><a href="${url}" target="_blank" style="color: blue; text-decoration: underline;">Open Bill in New Tab</a></div>`;
  
    tooltipEl.innerHTML = tooltipContent;
  
    // 6. Position the tooltip
    const { offsetLeft: positionX, offsetTop: positionY } = chart.canvas;
    tooltipEl.style.opacity = 1;
    tooltipEl.style.left = positionX + tooltip.caretX + 'px';
    tooltipEl.style.top = positionY + tooltip.caretY + 'px';

  }

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  // The "hover mode" and "intersect" go here in Chart.js 3+
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'nearest',
    intersect: false,
    axis: 'x'
  },
  plugins: {
    tooltip: {
      // Turn off default canvas tooltip
      enabled: false,
      external: externalTooltipHandler,
      // position: 'nearest' is still recognized by the new tooltip config
      // but if you want a custom "position" for your external tooltip,
      // you can remove or keep it here (it won't break).
      position: 'nearest',
    },
    customData: {
      dataRows: dataRows
    }
  },
  onClick: (event, elements, chart) => {
    if (elements.length > 0) {
      const elementIndex = elements[0].index;
      const row = dataRows[elementIndex];
      const url = `${process.env.REACT_APP_EP_BASE_URL}/admin/utility_accounts/${row.utility_account_id}/utility_bills/new?edit_bill_id=${row.utility_bill_id}`;
      window.open(url, '_blank');
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      position: 'left', // This will be the primary y-axis
    },
    y1: {
      beginAtZero: true,
      type: 'linear', // or 'logarithmic' if you need a different scale type
      position: 'right', // This will be the secondary y-axis
      grid: {
        drawOnChartArea: false, // hide grid lines on the chart area for this axis
      }
    },
    y2: {
      beginAtZero: true,
      type: 'linear', // or 'logarithmic' if you need a different scale type
      position: 'right', // This will be the secondary y-axis
      grid: {
        drawOnChartArea: false, // hide grid lines on the chart area for this axis
      }
    }
  }
};
  

  return (
    <Card className={classes.root}>
      <CardContent style={{ height: 600 }}>
        <Typography variant="h5" gutterBottom>
          Data Validation Chart
        </Typography>
        <Line data={chartData} options={chartOptions} />
      </CardContent>
    </Card>
  );
}