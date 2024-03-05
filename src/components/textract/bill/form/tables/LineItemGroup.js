import { Typography, Paper, makeStyles} from "@material-ui/core"
import LineItemTable from "./LineItemTable"
import MeterInfo from "../MeterInfo"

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

export default function LineItemGroup({group, bill, handleChargeChange, handleUsageChange, handleNewLineItem, uams, setGptBill}) {
  const styles=useStyles()
  return (
    <div className="line-item-group" style={{display:'flex'}}>

      <div className={styles.billEntryPaper}>

        <Typography align='left' variant='h3'>{group.name}</Typography>
        <br/>
        <LineItemTable
          isDisabled={!!bill.processed}
          role="charges"
          lineItems={group.charges}
          setGptBill={setGptBill}
          handleChange={handleChargeChange}
          uams={uams}
          handleNewLineItem={handleNewLineItem}
          />
        <LineItemTable
          isDisabled={!!bill.processed}
          role="usages"
          lineItems={group.usages}
          setGptBill={setGptBill}
          handleChange={handleUsageChange}
          uams={uams}
          handleNewLineItem={handleNewLineItem}
        />
      </div>
      <MeterInfo />
      {/* Group by dates. */}
      {/* Meter info goes in the right column. */}
    </div>
  )
}