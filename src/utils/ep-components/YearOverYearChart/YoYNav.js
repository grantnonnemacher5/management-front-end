import { a11yProps } from "../../../components/helpers/a11y";
import { Tabs, Tab, makeStyles } from '@material-ui/core';

const useStyles = makeStyles(theme => ({
  tabs: {
    [theme.breakpoints.down('sm')]: {
      minHeight: '32px', // Adjust the minHeight for smaller screens
    },
  },
  tab: {
    [theme.breakpoints.down('sm')]: {
      minHeight: '32px', // Adjust the minHeight for smaller screens
      fontSize: '0.65rem', // Adjust the fontSize for smaller screens
      padding: '6px 12px', // Adjust the padding for smaller screens
    },
  },
}));

export default function YoYNav({sideNavTabIndex, energyType, setSideNavTabIndex, setLoadingChart, orientation}) {
  const classes = useStyles();
  return ( 
    <Tabs   
      centered 
      indicatorColor="primary" 
      value={sideNavTabIndex} 
      orientation={orientation || "vertical"}
      className={classes.tabs}
      onChange={(e, val) => {setLoadingChart(true) ; setSideNavTabIndex(val) ; setTimeout(_ => setLoadingChart(false), 25)}}>
      <Tab label="Monthly Cost" {...a11yProps(0)} className={classes.tab} />
      <Tab label="Monthly Usage" {...a11yProps(1)} disabled={energyType === 'all-costs'} className={classes.tab} />
      <Tab label="Cumulative Cost" {...a11yProps(2)} className={classes.tab} />
      <Tab label="Cumulative Usage" {...a11yProps(3)} disabled={energyType === 'all-costs'} className={classes.tab} />
    </Tabs>
  )
}