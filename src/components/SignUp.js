import React, {useState} from 'react';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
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


export default function SignUp({history}) {
  const classes = useStyles();
  const [creds, setCreds] = useState({
    full_name: "",
    email: "",
    password: "",
    company_name: ""
  })
  const {user, setUser} = React.useContext(UserContext);

  const handleChange = e => setCreds({...creds, [e.target.name] : e.target.value })


  const handleSubmit = e => {
    e.preventDefault()
    console.log(creds)
    axios.post(`${baseUrl}/auth/signup`, creds)
      .then(r => {
        localStorage.setItem("jwt", r.data.token)
        setUser({...user, loggedIn: true})
        history.push("/myproperties")
      })
      .catch(err => console.log(err))
  }
  

  return (
      <Container component="main" maxWidth="xs">
      <CssBaseline />
      <div className={classes.paper}>
        <Avatar className={classes.avatar}>
          <p>EP</p>
        </Avatar>
        <Typography component="h1" variant="h5">
          Create an account
        </Typography>
        <form onSubmit={handleSubmit} className={classes.form} noValidate>
          <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="full_name"
              label="Full Name"
              id="full_name"
              value={creds.full_name}
              onChange={handleChange}
              autoComplete="current-password"
              autoFocus
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="company_name"
            label="Company"
            id="company_name"
            value={creds.company_name}
            onChange={handleChange}
            autoComplete="current-password"
          />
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
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="password_confirmation"
            label="Confirm Password"
            type="password"
            id="password_confirmation"
            value={creds.password_confirmation}
            onChange={handleChange}
            autoComplete="current-password"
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
              <RouterLink to="/login">
                <Link variant="body2">
                  {"Already have an account? Log in"}
                </Link>
              </RouterLink> 
            </Grid>
          </Grid>
        </form>
      </div>
    </Container>
  );
}