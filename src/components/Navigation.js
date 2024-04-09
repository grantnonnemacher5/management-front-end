import React from "react";
import {Tabs, Tab, AppBar} from "@material-ui/core";
import {Link, useLocation, useHistory} from "react-router-dom";
import { SettingsInputSvideoRounded } from "@material-ui/icons";
import UserContext from '../contexts/UserContext';
import logo from "../images/branding/logo.png";
import ColorPicker from "./ColorPicker";
import { darkenHexColor } from "./helpers/color-helpers";

export default function Navigation() {

    const location = useLocation()
    const {activeTheme, user, setUser} = React.useContext(UserContext)
    const history = useHistory();
    
    const getActiveTab = pathname => {
        if (pathname.includes("confirm") || pathname.includes("quickbooks")) {
            return 1
        } else if (pathname.includes("invoyage")) {
            return 2
        } else {
            return 0
        }
    }

    const [activeTab, setActiveTab] = React.useState(getActiveTab(location.pathname))

    React.useEffect(_ => {
        const {pathname} = location;
        setActiveTab(getActiveTab(pathname))

    }, [location.pathname])

    const logout = _ => {
        setUser({...user, loggedIn: false})
        localStorage.removeItem("jwt")
        history.push("/login")
    }
    const pushTo = path => history.push(path)

    
    return(
        <AppBar style={{background: activeTheme.palette.mode == "dark" ? darkenHexColor(activeTheme.palette.primary.main, 30) : activeTheme.palette.primary.main}} position="static">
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
                            // <Tab style={{color: 'white'}} onClick={_ => pushTo("/quickbooks")} className="nav-tab" label="Quickbooks" />,
                            <Tab style={{color: 'white'}} onClick={_ => pushTo("/invoyage")} className="nav-tab" label="Invoyage" />,
                            
                    ]
                     
                    : null
                    }
                    {user.loggedIn ?
                     <Tab style={{color: 'white'}} onClick={logout} className="nav-tab" label="Log Out" />
                    : <Tab style={{color: 'white'}} className="nav-tab" label="Energyprint" />}
                    {/* <Tab style={{color: 'white'}} className="nav-tab" label="Properties" to="/properties" component={Link} /> */}
                    {user && user.loggedIn && user.admin && <ColorPicker />}
            </Tabs>
        </AppBar>
    )
}