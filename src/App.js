import {useState, useEffect} from "react";
import './App.scss';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Navigation from "./components/Navigation";
import Copyright from "./components/Copyright";
import PropertiesList from "./components/properties/PropertiesList";
import { Route, BrowserRouter, useHistory, Switch } from "react-router-dom";
import {theme, darkTheme} from "./themes/eptheme";
import UserContext from "./contexts/UserContext";
import NewPropertyForm from "./components/properties/NewPropertyForm";
import PrivateRoute from "./utils/PrivateRoute";
import StripeContainer from "./components/stripe/StripeContainer";
import CheckToken from "./components/CheckToken";
import Quickbooks from "./components/quickbooks/Quickbooks"
import "react-loader-spinner/dist/loader/css/react-spinner-loader.css";
import ConfirmEmail from "./components/ConfirmEmail";
import RequestEmail from "./components/request-emails/RequestEmail";
import useMediaQuery from '@material-ui/core/useMediaQuery';
import EnergyPrint from "./utils/ep-components/EnergyPrint"
import SourceBillFiles from "./components/SourceBillFiles"
import Widgets from "./components/widgets/Widgets"

function App() {
  const [user, setUser] = useState({loggedIn: !!localStorage.getItem("jwt")})
  const [properties, setProperties] = useState([])
  const [selectedTemplate, setSelectedTemplate] = useState({name: "", subject: "", body: ""})
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const darkMode = false;
  return (
    <ThemeProvider theme={darkMode ? darkTheme : theme}>
      <UserContext.Provider value={{user, setUser, properties, setProperties, selectedTemplate, setSelectedTemplate }}>
        <BrowserRouter>
          <Switch>
            <Route path="/widgets">
              <Widgets />
              <Route exact path='/intervalchart' component={EnergyPrint} />
            </Route>
            <Route>
              <div className="App">
                <CheckToken />
                <Navigation />
                <PrivateRoute exact path="/" component={StripeContainer} />
                <PrivateRoute exact path="/request" component={RequestEmail} />
                <PrivateRoute exact path="/source_bill_files" component={SourceBillFiles} />
                <PrivateRoute exact path="/quickbooks" component={Quickbooks} />
                <Route exact path="/confirm" component={ConfirmEmail} />
                <Route path="/login" component={SignIn} />
                <Route path="/signup" component={SignUp} />
                <Route exact path="/checkout" component={StripeContainer} />
                <PrivateRoute exact path="/properties" component={PropertiesList} />
                <PrivateRoute exact path="/properties/new" component={NewPropertyForm} />
                <Copyright />
              </div>
            </Route>
          </Switch>
        </BrowserRouter>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
