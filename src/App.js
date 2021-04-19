import {useState} from "react";
import './App.scss';
import { ThemeProvider } from '@material-ui/core';
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Navigation from "./components/Navigation";
import Copyright from "./components/Copyright";
import PropertiesList from "./components/properties/PropertiesList";
import { Route, BrowserRouter } from "react-router-dom";
import eptheme from "./themes/eptheme";
import UserContext from "./contexts/UserContext";
import NewPropertyForm from "./components/properties/NewPropertyForm";
import PrivateRoute from "./utils/PrivateRoute";
import StripeContainer from "./components/stripe/StripeContainer";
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
  return (
    <ThemeProvider theme={eptheme}>
      <UserContext.Provider value={{user, setUser}}>
        <BrowserRouter>
            <div className="App">
              {user.loggedIn && <Navigation />}
              <Route exact path="/" component={SignIn} />
              <Route exact path="/login" component={SignIn} />
              <Route exact path="/signup" component={SignUp} />
              <Route exact path="/pay" component={StripeContainer} />
              <PrivateRoute exact path="/properties" component={PropertiesList} />
              <PrivateRoute exact path="/properties/new" component={NewPropertyForm} />
              <Copyright />
            </div>
        </BrowserRouter>
      </UserContext.Provider>
    </ThemeProvider>
  );
}

export default App;
