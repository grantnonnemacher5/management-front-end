import React from 'react';
import {Card, CardContent, Grid, Container, Typography} from "@material-ui/core";
import {toSnakeCase} from "../../helpers/regex-helpers"
import { getFormattedDateTZ } from '../../helpers/date-helpers';
import CompanySelect from "./form/CompanySelect"
import AccountSelect from "./form/AccountSelect"
import DateInput from './form/DateInput';
import GPTBill from './GPTBill';

const GriddedCard = ({gptBill, textractBill}) => {
  console.log(gptBill.invoice_date)
  const fields = [
    { name: 'Start Date', formatter: getFormattedDateTZ },
    { name: 'End Date', formatter: getFormattedDateTZ},
    { name: 'Invoice Date', formatter: v => <DateInput name="invoice_date" gptBill={gptBill} /> },
    { name: '', formatter:  v => <CompanySelect /> },
    { name: '', formatter:  v => <AccountSelect /> },
    { name: 'Total Cost', formatter:  v => (v ? `$${v.toFixed(2)}` : v) }
  ];

  return (
    <Container maxWidth="md">
      <Card variant="outlined" style={{ width: 900, margin: '20px auto' }}>
        <CardContent>
          <Grid container spacing={3}>
            {fields.map((field, index) => (
              <Grid key={index} item xs={6} sm={4}>
                  <Typography>{field.name}</Typography>
                  <Typography>{field.formatter(gptBill[toSnakeCase(field.name)] || textractBill[toSnakeCase(field.name)])}</Typography>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
}

export default GriddedCard;