import {useEffect, useContext, useState} from "react";
import {Button, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper} from "@material-ui/core";
import QuickbooksContext from "../../contexts/QuickbooksContext";
import moment from 'moment';


export default function InvoiceCard({i, setSelectedInvoice}) {
    const {selecedCompany} = useContext(QuickbooksContext)

    const lineItems = []
    if (i.Line.length && i.TxnTaxDetail && i.TxnTaxDetail.TaxLine && i.TxnTaxDetail.TaxLine.length) {
        lineItems.push(...i.Line, ...i.TxnTaxDetail.TaxLine);
    } else if (i.Line.length) {
        lineItems.push(...i.Line)
    } else {
        
    }


    return(
        <>
            <div className={`invoice-container`} key={i.DgId}>
                <div className="invoice-title-bar">
                    {i.CustomerRef ?<h3 style={{marginTop: 0}}> {i.CustomerRef.name} - {i.DocType} {i.TxnDate}</h3> : <h3 style={{marginTop: 0}}>{i.DocType} {i.TxnDate} </h3> }
                    <div>
                        <Button onClick={_ => setSelectedInvoice(null)}>Close X</Button>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between'}}>
                    <div style={{textAlign: "left", marginLeft: "25px"}}>
                        {i.CustomerRef && <li><b style={{margin: 0}}>Customer:</b> {i.CustomerRef.name}</li>}
                        <li><b>Transaction Type:</b> {i.DocType}</li>
                        <li><b>Transaction Date:</b> {moment(i.TxnDate).format("MM/DD/YYYY")}</li>
                        {i.DueDate && <li><b>Due Date:</b> {moment(i.DueDate).format("MM/DD/YYYY")}</li>}
                        {i.TxnTaxDetail && <li><b>Total Tax:</b> $ {i.TxnTaxDetail.TotalTax}</li>}
                        {i.TotalAmt !== undefined && <li><b>Total Amount:</b> $ {i.TotalAmt}</li>}
                        {(i.Balance !== undefined) && <li><b>Balance:</b> $ {i.Balance}</li>}
                    </div>
                    <div style={{textAlign: "left"}}>
                        {i.CustomerMemo && <li><b>External Memo:</b> {i.CustomerMemo.value}</li>}
                        {i.PrivateNote && <li><b>Private Note:</b> {i.PrivateNote}</li>}
                    </div>
                    <div>
                        <div className={`line-item-header`}>
                            <h3 style={{marginTop: 0}}>Line Items</h3>
                        </div>
                        <TableContainer component={Paper}>
                            <Table sx={{ minWidth: 650 }} aria-label="simple table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Detail Type</TableCell>
                                        <TableCell>Description</TableCell>
                                        <TableCell>Amount</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {lineItems.map((row, index) => (
                                        <TableRow 
                                            key={index}
                                        >
                                            <TableCell>{row.DetailType}</TableCell>
                                            <TableCell>{row.Description}</TableCell>
                                            <TableCell>$ {row.Amount}</TableCell>
                                        </TableRow>
                                    ))}

                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                </div>
            </div>
        </>
    )

}