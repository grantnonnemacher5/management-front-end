import {useState, useEffect} from "react";
import './App.scss';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Navigation from "./components/Navigation";
import InvoiageCopyright from "./components/InvoiageCopyright";
import {theme, darkTheme, invoiageTheme, buildTheme} from "./themes/eptheme";
import Confetti from "./utils/Confetti"
import { Route, BrowserRouter, useHistory, Switch } from "react-router-dom";

import UserContext from "./contexts/UserContext";
import PrivateRoute from "./utils/PrivateRoute";
import CheckToken from "./components/CheckToken";
import "react-loader-spinner/dist/loader/css/react-spinner-loader.css";
import ConfirmEmail from "./components/ConfirmEmail";
import useMediaQuery from '@material-ui/core/useMediaQuery';
import TextractContainer from "./components/textract/TextractContainer";
import { seo } from "./components/helpers/seo";

import Widgets from "./components/widgets/Widgets";

function App() {
  const [user, setUser] = useState({loggedIn: !!localStorage.getItem("jwt")})
  const [properties, setProperties] = useState([])
  const [activeTheme, setActiveTheme] = useState(theme)
  const [selectedTemplate, setSelectedTemplate] = useState({name: "", subject: "", body: ""})
  const [widgetOptions, setWidgetOptions] = useState({})
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const darkMode = false;
  useEffect(_ => {
    setActiveTheme(user && user.loggedIn && (true || user.admin) ? buildTheme({prefersDarkMode}) : invoiageTheme);
    seo({
      title: "Invoiage"
    })
  }
  , [user]) // TODO: Make this dynamic on embeds
  return (
    <ThemeProvider theme={activeTheme}>
      <UserContext.Provider value={{widgetOptions, setWidgetOptions, activeTheme, setActiveTheme, user, setUser, properties, setProperties, selectedTemplate, setSelectedTemplate }}>
        <h1>HI FROM INVOIAGE APP DOT JS</h1>
        <div key={`${activeTheme.palette.mode}-mode`} className={`${activeTheme.palette.mode}-mode`}>
          <Confetti />
          <BrowserRouter>
            <CheckToken />
            <Switch>
              <Route path="/widgets">
                <Widgets />
              </Route>
              <Route>
                <div className="App">
                  <Navigation />
                  
                  <PrivateRoute path="/invoiage" component={TextractContainer} />
                  <Route exact path="/confirm" component={ConfirmEmail} />
                  <Route path="/login" component={SignIn} />
                  <Route path="/signup" component={SignUp} />
                  <InvoiageCopyright />
                </div>
              </Route>
            </Switch>
          </BrowserRouter>
        </div>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
