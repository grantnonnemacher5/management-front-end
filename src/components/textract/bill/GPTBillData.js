import React from 'react';
import {Card, CardContent, Grid, Container, Typography, TableHead, Paper, Table, TableBody, TableCell, TableContainer} from "@material-ui/core";
import {toSnakeCase} from "../../helpers/regex-helpers"
import { getFormattedDateTZ } from '../../helpers/date-helpers';
import CompanySelect from "./form/CompanySelect"
import AccountSelect from "./form/AccountSelect"
import DateInput from './form/DateInput';
import GPTBill from './GPTBill';
import LineItemDateInput from "./form/LineItemDateInput"

const GriddedCard = ({gptBill, textractBill, isDisabled}) => {
  const fields = [
    { name: 'Start Date', formatter: _ => <LineItemDateInput disabled={isDisabled} role="start_date" gptBill={gptBill} /> },
    { name: 'End Date', formatter: _ => <LineItemDateInput disabled={isDisabled} role="end_date" gptBill={gptBill} />},
    { name: 'Invoice Date', formatter: _ => <DateInput disabled={isDisabled} name="invoice_date" gptBill={gptBill} /> },
    // { name: '', formatter:  _ => "More Stats" },
    // { name: '', formatter:  _ => "More stats" },
    { name: 'Total Cost', formatter:  v => (v ? `$${v.toFixed(2)}` : v) }
  ];

  return (
    <TableContainer style={{marginTop: 10}} component={Paper} elevation={5}>
      <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
        <TableHead>
          {fields.map((field, index) => (
              <TableCell style={{width: '100px'}}>
                  {field.name}
              </TableCell>
            ))}
            <TableCell />
            <TableCell />
            <TableCell />
            <TableCell />

        </TableHead>
        <TableBody>
          {fields.map((field, index) => (
            <TableCell>
                {field.formatter(gptBill[toSnakeCase(field.name)] || textractBill[toSnakeCase(field.name)])}
            </TableCell>
          ))}  
        </TableBody>
      </Table>
    </TableContainer>
    // <Container style={{marginLeft: 0, paddingLeft: 0}}>
    //   <Card variant="outlined" style={{ paddingLeft: 0, width: 800, margin: '20px 0px' }}>
    //     <CardContent style={{paddingLeft: 0}} >
    //       <Grid container spacing={0}>
    //         {fields.map((field, index) => (
    //           <Grid key={index} item xs={6} sm={3}>
    //               <Typography>{field.name}</Typography>
    //               <Typography>{field.formatter(gptBill[toSnakeCase(field.name)] || textractBill[toSnakeCase(field.name)])}</Typography>
    //           </Grid>
    //         ))}
    //       </Grid>
    //     </CardContent>
    //   </Card>
    // </Container>
  );
}

export default GriddedCard;