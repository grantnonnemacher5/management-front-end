import {Typography, Button, Link, Table, TableRow, TableBody, TableContainer, TableHead, TableCell, Paper} from "@material-ui/core"
import axiosAuth from "../../../utils/axiosWithAuth"
import {useEffect, useState} from "react"
import {getFormattedDateTZ} from "../../helpers/date-helpers"
import GPTBillData from "./GPTBillData"

export default function GPTBill({bill}) {
  console.log(bill.gpt_bill)
  const [gptBill, setGptBill] = useState(null)

  return (
    !!bill.gpt_bill
      ? <div>
        <Typography variant="h4">GPT Parsing</Typography>
        <GPTBillData textractBill={bill} GPTbill={bill.gpt_bill} />
        <TableContainer style={{marginTop: 10}} component={Paper}>
          <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
            <TableHead>
              <TableRow>
                <TableCell colSpan={10}>Charges (Total {bill.gpt_bill.charges.reduce((a,c) => a + c.amount, 0).toFixed(2)})</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '100px' }}>Start Date</TableCell>
                <TableCell sx={{ width: '100px' }}>End Date</TableCell>
                <TableCell sx={{ width: '200px' }}>Description</TableCell>
                <TableCell align="right"  sx={{ width: '200px' }}>Amount</TableCell>
                <TableCell align="center"  sx={{ width: '200px' }}>Meter</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bill.gpt_bill.charges.map((c) => (
                <TableRow
                  key={""}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell align="left">{getFormattedDateTZ(c.start_date)}</TableCell>
                  <TableCell align="left">{getFormattedDateTZ(c.end_date)}</TableCell>
                  <TableCell align="left">{c.description}</TableCell>
                  <TableCell align="right">${c.amount ? c.amount.toFixed(2) : ""}</TableCell>
                  <TableCell align="center">{c.meter_num}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TableContainer style={{marginTop: 10}} component={Paper}>
            <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={10}>Usages</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ width: '100px' }}>Start Date</TableCell>
                  <TableCell sx={{ width: '100px' }}>End Date</TableCell>
                  <TableCell sx={{ width: '200px' }}>Description</TableCell>
                  <TableCell align="right" sx={{ width: '100px' }}>Amount</TableCell>
                  <TableCell align="center" sx={{ width: '100px' }}>Meter</TableCell>
                  <TableCell align="center" sx={{ width: '40px' }}>Est?</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bill.gpt_bill.usages.map(u => 
                  <TableRow
                    key={""}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell align="left">{getFormattedDateTZ(u.start_date)}</TableCell>
                    <TableCell align="left">{getFormattedDateTZ(u.end_date)}</TableCell>
                    <TableCell align="left">{u.description}</TableCell>
                    <TableCell align="right">{u.amount} {u.measurement_unit}</TableCell>
                    <TableCell align="center">{u.meter_num}</TableCell>
                    <TableCell align="center">{u.estimated ? "✅" : ""}</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

      </div>
      : <Typography variant="h4">{bill.tables && bill.tables.length 
        ? `Click "Parse with GPT" to analyze line items`
        : `You must extract tables to parse with GPT`
      }</Typography>
  )

}