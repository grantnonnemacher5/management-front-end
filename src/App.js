import {useState} from "react";
import './App.css';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Navigation from "./components/Navigation";
import Copyright from "./components/Copyright";
import PropertiesList from "./components/properties/PropertiesList";
import { Route, BrowserRouter } from "react-router-dom";
import eptheme from "./themes/eptheme";
import UserContext from "./contexts/UserContext";


// LOGIN
// SIGNUP
//  - CREATE PERSON
//  - CREATE USER
//  - CREATE COMPANY
// (USE LIVE DEMO PERSON CONTROLLER FOR EXAMPLE)
// CREATE PROPERTY form (use current onboarding form)
// Set password reset to point at EP's pw reset form


function App() {
  const [user, setUser] = useState({loggedIn: !!localStorage.getItem("jwt")})
  return (
    <ThemeProvider theme={eptheme}>
      <UserContext.Provider value={{user, setUser}}>
        <BrowserRouter>
            <div className="App">
              <Navigation />
              <Route exact path="/" component={SignIn} />
              <Route exact path="/login" component={SignIn} />
              <Route exact path="/signup" component={SignUp} />
              <Route exact path="/myproperties" component={PropertiesList} />
              <Copyright />
            </div>
        </BrowserRouter>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
