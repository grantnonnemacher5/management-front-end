import { Tabs, Tab, AppBar } from "@material-ui/core"
import {a11yProps} from "../helpers/a11y"

export default function ModeTabs({index, setIndex}) {
  return(
    <AppBar position="static" color="default">
      <Tabs   
        centered 
        indicatorColor="primary" 
        value={index} 
        style={{borderBottom: '1px solid #d6d6d6'}}
        onChange={(e, val) => setIndex(val)}>
        <Tab label="Intake" {...a11yProps(0)} />
        <Tab label="Processing" {...a11yProps(1)} />
      </Tabs>
    </AppBar>
  )
}