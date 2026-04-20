import {Paper, TableContainer, TableRow, TextField, TableCell, TableBody, Table, Divider, makeStyles} from "@material-ui/core"
import ApplicableCheckbox from "../ApplicableCheckbox"
import ChargeTypeSelect from "../ChargeTypeSelect"
import UsageTypeSelect from "../UsageTypeSelect"
import TableHeader from "./TableHeader"
import UamSelect from "../UamSelect"
import GPTBillContext from "../../../../../contexts/GPTBillContext"
import React, { useContext, useCallback, useState } from "react"
import UserContext from "../../../../../contexts/UserContext"
import AmountInput from "./AmountInput";
import { UNFOCUSABLE_PROPS } from "../../../../helpers/constants"

const useStyles = makeStyles({
  dateInput: {
    "& .MuiInputBase-input": {
      padding: "8px", // Applies to the inner input element
    },
  },
});

// NOTE(perf): wrapped in React.memo so sibling groups/rows don't re-render
// when unrelated state changes higher up. Parent passes stable useCallback
// handlers, so shallow prop equality holds for typical typing/editing flows.
const LineItemTable = ({role, lineItems, handleChange,gptBill, setGptBill, uams, handleNewLineItem, isDisabled, uam, groupIndex }) => {
  const {lineItemIsValid } = useContext(GPTBillContext)
  const {activeTheme} = useContext(UserContext)

  const classes = useStyles()
  
  return ( 
    <>
      <TableContainer style={{marginTop: 2, 
        borderBottomLeftRadius: role === "usages" ? 0 : undefined, 
        borderBottomRightRadius: role === "usages" ? 0 : undefined,
        borderTopLeftRadius: role === "charges" ? 0 : undefined, 
        borderTopRightRadius: role === "charges" ? 0 : undefined
      
      }} 
        component={Paper} elevation={4}>
        <Table sx={{ minWidth: 800 }} aria-label="Tables Data">
          <TableHeader isProcessed={isDisabled} handleNewLineItem={handleNewLineItem} charges={lineItems} uam={uam} role={role} />
          <TableBody>
            {lineItems.map((li, idx) => (
              <TableRow
                key={`${uam && uam.id}-${role}-${li.id || idx}`}
                sx={{ '&:last-child td, &:last-child th': { border: 0 }, opacity: li.applicable ? 1 : 0.5, background: !lineItemIsValid(li) ? activeTheme.palette.mode == "dark" ? "#6f1414" : '#ffc6c6' : 'none' }}
              >
                <TableCell align="left">
                  <TextField
                    disabled={isDisabled}
                    type="date"
                    name="start_date"
                    error={!li.start_date || new Date(li.start_date) > new Date(li.end_date)}
                    value={li.start_date && li.start_date.split("T")[0]}
                    onChange={e => handleChange(li, e)}
                    InputProps={UNFOCUSABLE_PROPS}
                    // className={classes.dateInput}
                    />
                  {/* {getFormattedDateTZ(li.start_date)} */}
                </TableCell>
                <TableCell align="left">
                  <TextField
                    disabled={isDisabled}
                    type="date"
                    name="end_date"
                    error={!li.end_date || new Date(li.start_date) > new Date(li.end_date)}
                    value={li.end_date && li.end_date.split("T")[0]}
                    onChange={e => handleChange(li, e)}
                    InputProps={UNFOCUSABLE_PROPS}
                    inputProps={{
                      style: { padding: '8px' },
                    }}
                    // className={classes.dateInput}
                  />
                </TableCell>
                <TableCell align="left">{li.description}</TableCell>
                <TableCell align="left">
                  { role == "charges" 
                    ? <ChargeTypeSelect disabled={isDisabled} charge={li} liIndex={idx} setGptBill={setGptBill} />
                    : <UsageTypeSelect disabled={isDisabled} usage={li} liIndex={idx} setGptBill={setGptBill} />
                  }
                </TableCell>
                <TableCell align="center">
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: role == 'usages' ? 'flex-end' : 'center'}}>
                    <AmountInput 
                      isDisabled={isDisabled}
                      handleChange={handleChange}
                      li={li}
                      // tabIndex={(groupIndex * 100) + (role == "charges" ? gptBill.usages.length : 0) + idx}
                    />
                    <span style={{width: 50, textAlign: 'left'}}>&nbsp;&nbsp;
                      { role == "usages" && li.measurement_unit}
                    </span>

                    
                  </div>
                </TableCell>
                <TableCell align="center">{li.meter_num}</TableCell>
                {role == "usages" && <TableCell align="center">{li.estimated ? "✅" : ""}</TableCell>}
                <TableCell align="center">
                  <UamSelect 
                    disabled={isDisabled}
                    uams={uams}
                    li={li}
                    liType={role.replace(/s$/, "")} 
                    liIndex={idx} 
                    setGptBill={setGptBill}
                    gptBill={gptBill}
                    
                  />
                </TableCell>
                <TableCell align="center">
                  <ApplicableCheckbox 
                    disabled={isDisabled} 
                    li={li}
                    liType={role.replace(/s$/, "")} 
                    liIndex={idx} 
                    setGptBill={setGptBill}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}

export default React.memo(LineItemTable);