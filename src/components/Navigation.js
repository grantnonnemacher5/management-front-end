import React from "react";
import {Tabs, Tab, AppBar} from "@material-ui/core";
import {Link, useLocation, useHistory} from "react-router-dom";
import { SettingsInputSvideoRounded } from "@material-ui/icons";
import UserContext from '../contexts/UserContext';
import logo from "../images/branding/logo.png";

export default function Navigation() {
    const location = useLocation()
    const {user, setUser} = React.useContext(UserContext)
    const history = useHistory();
    const [activeTab, setActiveTab] = React.useState(0)
    React.useEffect(_ => {
        location.pathname.includes("confirm") ? setActiveTab(1) : setActiveTab(0)
        location.pathname.includes("request") ? setActiveTab(0) : setActiveTab(0)
        location.pathname.includes("quickbooks") ? setActiveTab(1) : setActiveTab(0)
    }, [location.pathname])

    const logout = _ => {
        setUser({...user, loggedIn: false})
        localStorage.removeItem("jwt")
        history.push("/login")
    }
    const pushTo = path => history.push(path)

    
    return(
        <AppBar position="static">
             <Tabs
              TabIndicatorProps={{style: {background: "white"} }}
              value={activeTab}
              onChange={(e, v) => setActiveTab(v)}
              indicatorColor={"secondary"}
              style={{color: "white"}}
              centered>
                    {/* <Tab style={{color: 'white'}} className="nav-tab" label="Profile" to="/" component={Link} />
                    <Tab style={{color: 'white'}} className="nav-tab" label="Confirm Email" to="/confirm" component={Link} /> */}
                    {user.admin 
                    ? [
                            <Tab style={{color: 'white'}} onClick={_ => pushTo("/request")} className="nav-tab" label="Utility Requests" />,
                            <Tab style={{color: 'white'}} onClick={_ => pushTo("/quickbooks")} className="nav-tab" label="Quickbooks" />
                    ]
                     
                    : null
                    }
                    {user.loggedIn ?
                     <Tab style={{color: 'white'}} onClick={logout} className="nav-tab" label="Log Out" />
                    : <Tab style={{color: 'white'}} className="nav-tab" label="Energyprint" />}
                    {/* <Tab style={{color: 'white'}} className="nav-tab" label="Properties" to="/properties" component={Link} /> */}
            </Tabs>
        </AppBar>
    )
}