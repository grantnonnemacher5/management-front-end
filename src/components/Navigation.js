import React from "react";
import {Tabs, Tab, AppBar} from "@material-ui/core";
import {Link} from "react-router-dom";

export default function Navigation() {
    const [activeTab, setActiveTab] = React.useState(window.location.href.includes("myproperties") ? 1 : 0)
    return(
        <AppBar position="static">
             <Tabs
              TabIndicatorProps={{style: {background: "white"} }}
              value={activeTab}
              onChange={(e, v) => setActiveTab(v)}
              indicatorColor={"secondary"}
              style={{color: "white"}}
              centered>
              <Tab style={{color: 'white'}} className="nav-tab" label="Home" to="/" component={Link} />
              <Tab style={{color: 'white'}} className="nav-tab" label="My Properties" to="/myproperties" component={Link} />
            </Tabs>
        </AppBar>
    )
}