import {useState} from "react";
import './App.css';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import Navigation from "./components/Navigation";
import Copyright from "./components/Copyright";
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
  const [user, setUser] = useState({loggedIn: false})
  return (
    <ThemeProvider theme={eptheme}>
      <UserContext.Provider value={{user, setUser}}>
        <BrowserRouter>
            <div className="App">
              <Navigation />
              <Route path="/" component={SignIn} />
              <Copyright />
            </div>
        </BrowserRouter>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
