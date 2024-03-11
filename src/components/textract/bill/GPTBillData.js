import React, {useEffect, useState} from 'react';
import {Card, CardContent, Grid, Container, Typography, TableHead, Paper, Table, TableBody, TableCell, TableContainer} from "@material-ui/core";
import {toSnakeCase} from "../../helpers/regex-helpers"
import DateInput from './form/DateInput';
import LineItemDateInput from "./form/LineItemDateInput"
import ClearButton from './ClearButton';

const GriddedCard = ({gptBill, textractBill, isDisabled, setGptBill}) => {

  const sortConfidence = (a, b) => (b.confidence || 0) - (a.confidence || 0)
  const sortCharges = (a, b) => {
    if (a.response.includes('.') && !b.response.includes('.')) {
        return -1; // Place 'a' before 'b'
    } else if (!a.response.includes('.') && b.response.includes('.')) {
        return 1; // Place 'b' before 'a'
    }
        return 0; // Keep original order if both have a dot or neither
  }
  const [total, setTotal] = useState({
    textract: 0,
    gpt: null
  })
  useEffect(_ => {
    let textract, gpt;
    let queryTotal = textractBill.queries.filter(q => q.name == "total_charges" && q.response).sort(sortConfidence).sort(sortCharges)[0]
    if (queryTotal) {
      textract = queryTotal.response
    } if (gptBill["total_cost"]) {
      gpt = gptBill["total_cost"]
    } 

    setTotal({gpt, textract})
  }, [textractBill])
  const fields = [
    { name: 'Start Date', formatter: _ => <LineItemDateInput disabled={isDisabled} role="start_date" gptBill={gptBill} /> },
    { name: 'End Date', formatter: _ => <LineItemDateInput disabled={isDisabled} role="end_date" gptBill={gptBill} />},
    { name: 'Invoice Date', formatter: _ => <DateInput disabled={isDisabled} name="invoice_date" gptBill={gptBill} textractBill={textractBill} /> },
  ];

  const handleClear = e => setGptBill(prevState => ({
    ...prevState,
    charges: [],
    usages: [{utility_usage_type_id: 1, amount: null, start_date: gptBill.start_date, end_date: gptBill.end_date, applicable: true}]
  }))

  return (
    <TableContainer style={{marginTop: 10}} component={Paper} elevation={5}>
      <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
        <TableHead>
          {fields.map((field, index) => (
            <TableCell style={{width: '100px'}}>
                {field.name}
            </TableCell>
          ))}
          <TableCell style={{width: '100px'}}>
              Total Cost (Textract)
          </TableCell>
          <TableCell style={{width: '100px'}}>
              Total Cost (GPT)
          </TableCell>
          <TableCell>
            <ClearButton 
              handleClear={handleClear}
            />
          </TableCell>
          <TableCell />
          <TableCell />

        </TableHead>
        <TableBody>
          {fields.map((field, index) => (
            <TableCell>
                {field.formatter(textractBill[toSnakeCase(field.name) || gptBill[toSnakeCase(field.name)]])}
            </TableCell>
          ))}  
          <TableCell>
              {total.textract || ""}
          </TableCell>
          <TableCell>
              {total.gpt || ""}
          </TableCell>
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