import React from 'react';
import UserContext from "../contexts/UserContext";
import {Container, Typography, Button} from "@material-ui/core";
import {redirectToRails} from "./helpers/rails-helpers";

export default function LoggedIn() {
    const {user, setUser} = React.useContext(UserContext);
    React.useEffect(() => {
        redirectToRails();
    }, []);
    const logOut = _ => {
        setUser({...user, loggedIn: false})
        localStorage.removeItem('jwt')
    }

    return (
        <Container>
            <Typography style={{marginTop: "30px"}} variant='h4'>You are logged in. Redirecting you...</Typography>
            {/* <Button onClick={logOut} style={{marginTop: "30px"}} variant="contained">Log Out</Button> */}
        </Container>
    )   
}