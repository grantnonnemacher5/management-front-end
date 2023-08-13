import React from 'react';
import {Card, CardContent, Grid, Container, Typography} from "@material-ui/core";
import {toSnakeCase} from "../../helpers/regex-helpers"
import { getFormattedDateTZ } from '../../helpers/date-helpers';
const GriddedCard = ({GPTbill, textractBill}) => {
  const fields = [
    { name: 'Start Date', formatter: getFormattedDateTZ },
    { name: 'End Date', formatter: getFormattedDateTZ},
    { name: 'Invoice Date', formatter: getFormattedDateTZ },
    { name: 'Utility Company Name', formatter:  v => v },
    { name: 'Acct Num', formatter:  v => v },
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
                <Typography>{field.formatter(GPTbill[toSnakeCase(field.name)] || textractBill[toSnakeCase(field.name)])}</Typography>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
}

export default GriddedCard;