
import { useContext } from "react";
import { a11yProps } from "../../../components/helpers/a11y";
import { Tabs, Tab, makeStyles, Paper } from '@material-ui/core';
import WidgetContext from "../../../contexts/WidgetContext";

const useStyles = makeStyles(theme => ({
  tabs: {
    [theme.breakpoints.down('sm')]: {
      minHeight: '32px', // Adjust the minHeight for smaller screens
    },
  },
  tab: {
    '@media (max-width: 600px)': {
      minHeight: '32px', // Adjust the minHeight for smaller screens
      fontSize: '1rem', // Adjust the fontSize for smaller screens
      padding: '6px 12px', // Adjust the padding for smaller screens
    },
  },
}));

export default function YoYNav({sideNavTabIndex, energyType, setSideNavTabIndex, setLoadingChart, orientation}) {
  const classes = useStyles();
  const {windowWidth} = useContext(WidgetContext)
  return ( 

    // <Paper style={{background: "#fcfcfc", marginBottom: 10}}>
      <Tabs   
        centered 
        indicatorColor="primary" 
        variant={windowWidth < 600 ? "fullWidth" : "standard"}
        value={sideNavTabIndex} 
        orientation={windowWidth < 600 ? "vertical" : orientation || "horizontal"}
        className={classes.tabs}
        TabIndicatorProps={{
          style: {display: 'none'}
        }}
        onChange={(e, val) => {setLoadingChart(true); setSideNavTabIndex(val); setTimeout(_ => setLoadingChart(false), 25)}}>
        <Tab label="Monthly Cost" {...a11yProps(0)} className={classes.tab} />
        <Tab label="Monthly Usage" {...a11yProps(1)} disabled={energyType === 'all-costs'} className={classes.tab} />
        <Tab label="Cumulative Cost" {...a11yProps(2)} className={classes.tab} />
        <Tab label="Cumulative Usage" {...a11yProps(3)} disabled={energyType === 'all-costs'} className={classes.tab} />
      </Tabs>
    // </Paper>
  )
}