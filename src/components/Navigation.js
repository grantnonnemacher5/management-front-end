import React from "react";
import {Tabs, Tab, AppBar} from "@material-ui/core";
import {Link, useLocation} from "react-router-dom";

export default function Navigation() {
    const location = useLocation()
    const [activeTab, setActiveTab] = React.useState(location.pathname.includes("confirm") ? 1 : 0)
    return(
        <AppBar position="static">
             <Tabs
              TabIndicatorProps={{style: {background: "white"} }}
              value={activeTab}
              onChange={(e, v) => setActiveTab(v)}
              indicatorColor={"secondary"}
              style={{color: "white"}}
              centered>
                    <Tab style={{color: 'white'}} className="nav-tab" label="Profile" to="/" component={Link} />
                    <Tab style={{color: 'white'}} className="nav-tab" label="Confirm Email" to="/confirm" component={Link} />
                    {/* <Tab style={{color: 'white'}} className="nav-tab" label="Properties" to="/properties" component={Link} /> */}
            </Tabs>
        </AppBar>
    )
}