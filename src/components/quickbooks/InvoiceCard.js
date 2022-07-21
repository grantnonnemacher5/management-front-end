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
                        {i.CustomerRef && <span>><b style={{margin: 0}}>Customer:</b> {i.CustomerRef.name}</span>}
                        <span>><b>Transaction Type:</b> {i.DocType}</span>
                        <span>><b>Transaction Date:</b> {moment(i.TxnDate).format("MM/DD/YYYY")}</span>
                        {i.DueDate && <span>><b>Due Date:</b> {moment(i.DueDate).format("MM/DD/YYYY")}</span>}
                        {i.TxnTaxDetail && <span>><b>Total Tax:</b> $ {i.TxnTaxDetail.TotalTax}</span>}
                        {i.TotalAmt !== undefined && <span>><b>Total Amount:</b> $ {i.TotalAmt}</span>}
                        {(i.Balance !== undefined) && <span>><b>Balance:</b> $ {i.Balance}</span>}
                    </div>
                    <div style={{textAlign: "left"}}>
                        {i.CustomerMemo && <span>><b>External Memo:</b> {i.CustomerMemo.value}</span>}
                        {i.PrivateNote && <span>><b>Private Note:</b> {i.PrivateNote}</span>}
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