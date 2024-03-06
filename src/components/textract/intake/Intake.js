import { useState, useEffect } from "react"
import TabPanel from "../../request-emails/TabPanel"
import IntakeAppBar from "./IntakeAppBar"
import IntakeTable from "./tables/IntakeTable"
import IntakeContext from "../../../contexts/IntakeContext"
import ScraperMonitor from "./scrapers/ScraperMonitor"
import "./Intake.scss"

export default function Intake(props) {

  const [queueTabIndex, setQueueTabIndex] = useState(1)
  const [accounts, setAccounts] = useState([])
  const [selectedIntakeAccount, setSelectedIntakeAccount] = useState(null)
  useEffect(_ => setSelectedIntakeAccount(null), [queueTabIndex])
  const removeAccount = account => {
    setAccounts(accounts.filter(acc => acc.id != account.id))
  }
  return (
    <IntakeContext.Provider value={{accounts, setAccounts, removeAccount, selectedIntakeAccount, setSelectedIntakeAccount}}>
      <div className="invoyage-intake">
        <IntakeAppBar 
          queueTabIndex={queueTabIndex}
          setQueueTabIndex={setQueueTabIndex}
        />
        <TabPanel value={queueTabIndex} index={0} >
          <IntakeTable sources={["EP Manual", "EP Scraped", "ARDEM"]}/>
        </TabPanel>
        <TabPanel value={queueTabIndex} index={1} >
          <IntakeTable sources={["EP Manual"]}/>
        </TabPanel>
        <TabPanel value={queueTabIndex} index={2} >
          <IntakeTable sources={["EP Scraped"]}/>
        </TabPanel>
        <TabPanel value={queueTabIndex} index={3} >
          <IntakeTable sources={["ARDEM"]}/>
        </TabPanel>
        <TabPanel value={queueTabIndex} index={4} >
          <ScraperMonitor />
        </TabPanel>
      </div>
    </IntakeContext.Provider>
  )
}