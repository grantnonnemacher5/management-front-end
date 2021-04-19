import React, {useState, useContext, useEffect} from 'react';
import {useHistory, useLocation} from "react-router-dom";
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import Alert from "@material-ui/core/Alert";
import CssBaseline from '@material-ui/core/CssBaseline';
import TextField from '@material-ui/core/TextField';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Link from '@material-ui/core/Link';
import Grid from '@material-ui/core/Grid';
import {Link as RouterLink } from "react-router-dom";
import LockOutlinedIcon from '@material-ui/icons/LockOutlined';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';
import axios from "axios";
import UserContext from "../contexts/UserContext";
import LoggedIn from "./LoggedIn";
import "./AuthForm.scss"

const baseUrl = process.env.REACT_APP_EP_API_URL;

const useStyles = makeStyles((theme) => ({
  paper: {
    marginTop: theme.spacing(8),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  avatar: {
    margin: theme.spacing(1),
    backgroundColor: theme.palette.secondary.main,
  },
  form: {
    width: '100%', // Fix IE 11 issue.
    marginTop: theme.spacing(1),
  },
  submit: {
    margin: theme.spacing(3, 0, 2),
  },
}));




export default function SignIn() {
  const classes = useStyles();
  const {user, setUser} = useContext(UserContext);
  const [expired, setExpired] = useState(false);
  const [creds, setCreds] = useState({
    email: "",
    password: "",
    remember: false
  })
  const toggleRemember = _ => setCreds({...creds, remember: !creds.remember })
  const handleChange = e => setCreds({...creds, [e.target.name] : e.target.value })
  const history = useHistory();
  const location = useLocation();
  const handleSubmit = e => {
    e.preventDefault()
    console.log(creds)
    axios.post(`${baseUrl}/auth/login`, creds)
      .then(r => {
        console.log(r)
        localStorage.setItem("jwt", r.data.token)
        setUser({...user, loggedIn: true})
        history.push("/properties")
      })
      .catch(err => console.log(err))
  }

  useEffect(_ => {
    if (new URLSearchParams(location.search).get('expired')) {
      setExpired(true);
      history.push('/login')
    }
  },[location])
  

  return (
    !user.loggedIn ? 
    <Container component="main" maxWidth="xs">
      <CssBaseline />
      <div className={classes.paper}>
        {expired && <Alert variant='outlined' className="expired-token-alert" severity="warning">Your session has expired. Please log in again.</Alert> }
        <Avatar className={classes.avatar}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign in
        </Typography>
        <form onSubmit={handleSubmit} className={classes.form} noValidate>
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            value={creds.email}
            onChange={handleChange}
            autoComplete="email"
            autoFocus
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            value={creds.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
          <FormControlLabel
            control={<Checkbox  name="remember" 
                                onChange={toggleRemember} 
                                value={creds.remember} 
                                color="primary" 
                    />}
            label="Remember me"
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            className={classes.submit}
          >
            Sign In
          </Button>
          <Grid container>
            <Grid item xs>
              <Link target="_blank" rel="noopener noreferrer" href="https://live.energyprint.com/password_resets/new" variant="body2">
                Forgot password?
              </Link>
            </Grid>
            <Grid item>
              <RouterLink to="/signup">
                <Link component="span" variant="body2">
                  {"Don't have an account? Sign Up"}
                </Link>
              </RouterLink> 
            </Grid>
          </Grid>
        </form>
      </div>
    </Container>
    : 
    <LoggedIn />
  );
}