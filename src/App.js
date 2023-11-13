import {useState, useEffect} from "react";
import './App.scss';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Navigation from "./components/Navigation";
import Copyright from "./components/Copyright";
import PropertiesList from "./components/properties/PropertiesList";
import { Route, BrowserRouter, useHistory } from "react-router-dom";
import {theme, darkTheme, buildTheme} from "./themes/eptheme";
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
import SourceBillFiles from "./components/SourceBillFiles"
import TextractContainer from "./components/textract/TextractContainer";
import BillingPortfolios from "./components/billing-portfolios/BillingPortfolios";
import BillableCompaniesList from "./components/billing-portfolios/BillableCompaniesList"
// TODOS:
// LOGIN x
// SIGNUP x
//  - CREATE PERSON x 
//  - CREATE USER x 
//  - CREATE COMPANY x 
// CREATE PROPERTY form (use current onboarding form) x 
// CREATE UTILITY ACCOUNTS
// DOCUMENT UPLOAD
// EDIT PROPERTY form
// Set password reset to point at EP's pw reset form x

function App() {
  const [user, setUser] = useState({loggedIn: !!localStorage.getItem("jwt")})
  const [properties, setProperties] = useState([])
  const [activeTheme, setActiveTheme] = useState(theme)
  const [selectedTemplate, setSelectedTemplate] = useState({name: "", subject: "", body: ""})
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const darkMode = false;
  useEffect(_ => console.log(activeTheme), [activeTheme])
  useEffect(_ => setActiveTheme(user && user.loggedIn && user.admin ? buildTheme() : theme), [user])
  return (
    <ThemeProvider theme={activeTheme}>
      <UserContext.Provider value={{activeTheme, setActiveTheme, user, setUser, properties, setProperties, selectedTemplate, setSelectedTemplate }}>
        <div key={`${activeTheme.palette.mode}-mode`}class={`${activeTheme.palette.mode}-mode`}>
          <BrowserRouter>
              <div className="App">
                <CheckToken />
                <Navigation />
                <PrivateRoute exact path="/" component={StripeContainer} />
                <PrivateRoute exact path="/request" component={RequestEmail} />
                <PrivateRoute exact path="/quickbooks" component={Quickbooks} />
                <PrivateRoute exact path="/source_bill_files" component={SourceBillFiles} />
                <PrivateRoute path="/invoyage" component={TextractContainer} />
                <Route exact path="/confirm" component={ConfirmEmail} />
                <Route exact path="/billing_portfolios" render={props => <BillableCompaniesList {...props} />} />
                <Route exact path="/billing_portfolios/:id" render={props => <BillingPortfolios {...props} />} />
                <Route path="/login" component={SignIn} />
                <Route path="/signup" component={SignUp} />
                <Route exact path="/checkout" component={StripeContainer} />
                <PrivateRoute exact path="/properties" component={PropertiesList} />
                <PrivateRoute exact path="/properties/new" component={NewPropertyForm} />
                <Copyright />
              </div>
          </BrowserRouter>
        </div>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
