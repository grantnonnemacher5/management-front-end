import { Typography, Paper, makeStyles, Divider} from "@material-ui/core"
import LineItemTable from "./LineItemTable"
import { useState } from "react"
import MeterInfo from "../MeterInfo"
import { IANAZone } from "luxon"

const useStyles= makeStyles(theme => ({

  billEntryPaper: {
      width: '80%',
      padding: theme.spacing(2,2,2),
      margin: "5px 0"
  },
  configSelect: {
      width: 400, 
      marginLeft: 5, 
      textAlign: 'left', 
      padding: 5
  }
}))

const LigTitle = ({uam, group}) => uam ? <Typography style={{fontWeight: 'bold'}} align='left' variant='h5'>
  {uam.utility_company_name} - {uam.acct_num} - {uam.meter_num || uam.um_meter_num || "No Meter #"} - {uam.display_name} - {uam.association_type}
</Typography> : null

export default function LineItemGroup({uam, idx, group, bill, handleChargeChange, handleUsageChange, handleNewLineItem, uams, gptBill, setGptBill}) {
  const styles=useStyles()
  return (
    <>
      {idx != 0 && <Divider style={{margin: 12}} />}
      <div className="line-item-group" style={{display: uam ? 'flex' : 'none'}}>

        <div className={styles.billEntryPaper}>

          <LigTitle uam={uam} group={group} />
          <br/>
          <LineItemTable
            isDisabled={!!bill.processed}
            role="usages"
            lineItems={group.usages}
            setGptBill={setGptBill}
            gptBill={gptBill}
            handleChange={handleUsageChange}
            uams={uams}
            uam={uam}
            handleNewLineItem={handleNewLineItem}
          />
          <LineItemTable
            isDisabled={!!bill.processed}
            role="charges"
            lineItems={group.charges}
            setGptBill={setGptBill}
            gptBill={gptBill}
            handleChange={handleChargeChange}
            uams={uams}
            uam={uam}
            handleNewLineItem={handleNewLineItem}
            />
        </div>
        <MeterInfo uam={uam} group={group} />
        {/* Group by dates. */}
      </div>
    </>
  )
}