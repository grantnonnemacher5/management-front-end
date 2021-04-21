import {useState} from 'react';
import {Grid, Button, Typography, Paper, TextField} from '@material-ui/core';
const INITIAL_USER = {
    email: "",
    full_name: ""
}

export default function AttachUsers({attachedUsers, setAttachedUsers}) {
    const [newUser, setNewUser] = useState(INITIAL_USER)

    const handleChange = e => {
        setNewUser({ ...newUser, [e.target.name]: e.target.value })
    }

    const addUser = e => {
        console.log("HELLO")
        e.preventDefault();
        setAttachedUsers([...attachedUsers, newUser])
        setNewUser(INITIAL_USER)
    }

    const removeUser = name => {
        setAttachedUsers(attachedUsers.filter(au => au.full_name !== name))
    }

    return(
        <div className="attach-users">
            <Typography variant='h4'>Add additional users to your company:</Typography>
            <div className="added-users-container">
                {attachedUsers.map(au => 
                    <Paper style={{display: 'flex', alignItems: 'center', justifyContent: "space-around"}}>
                        <div>
                            <p>{au.full_name}</p>
                            <p>{au.email}</p>
                        </div>
                        <Button onClick={_ => removeUser(au.full_name)}>Remove User</Button>
                    </Paper>
                        
                )}
            </div>
            <Grid container spacing={3}>
                <Grid item sm>
                <TextField
                    variant="outlined"
                    margin="normal"
                    required
                    fullWidth
                    id="full_name"
                    label="Full Name"
                    name="full_name"
                    value={newUser.full_name}
                    onChange={handleChange}
                    autoComplete="full_name"
                    autoFocus
                />
                </Grid>
                <Grid item sm>
                <TextField
                    variant="outlined"
                    margin="normal"
                    required
                    fullWidth
                    id="email"
                    label="Email Address"
                    name="email"
                    value={newUser.email}
                    onChange={handleChange}
                    autoComplete="email"
                    autoFocus
                />
                </Grid>
                <Grid item>
                <Button
                    id="add-user-button"
                    className="add-button"
                    type="button"
                    onClick={addUser}
                    variant="contained"
                    color="primary"
                    // className={classes.submit}
                >+</Button>
                </Grid>
        
            </Grid>
        </div>
    )
}