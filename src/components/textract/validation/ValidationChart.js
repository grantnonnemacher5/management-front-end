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
  const labels = dataRows.map((row, index) => `Utility Bill #${row.utility_bill_id}`);

  // Now we build each dataset. 
  // We'll do a lil color rotation so each dataset stand out.
  const datasets = columns.map((col, idx) => ({
    label: col,
    data: dataRows.map((row) => row[col] ?? 0),
    backgroundColor: `hsl(${(idx * 30) % 360}, 70%, 50%)`,
    borderColor:  `hsl(${(idx * 30) % 360}, 70%, 50%)`,
    // if you want border or other styling, throw it here
    borderWidth: 1,
  }));

  const chartData = {
    labels,
    datasets,
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
      },
    },
    plugins: {
      tooltip: {
        titleFont: {
          size: 24,
          weight: 'bold'
        },
        bodyFont: {
          size: 20
        },
        position: 'nearest',
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function({ dataset, parsed }) {
            const { label = '', measurementUnit = 'kbtus' } = dataset;
            let result = label ? ` ${label}: ` : '';
            if (label == "usage_amount") {
              result += `${parseFloat(parsed.y).toFixed(4).toLocaleString()} ${uam.measurement_unit_name}`;
            } else if (label == "demand_amount" && parsed.y) {
              result += `${parseFloat(parsed.y).toFixed(4).toLocaleString()} kW`;
            } else {
              result += `$${parseFloat(parsed.y).toFixed(2).toLocaleString()}`;
            }
            return result;
          }
        },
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