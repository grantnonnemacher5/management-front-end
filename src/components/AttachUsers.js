import {useState} from 'react';
import {Table, TableBody, TableCell, TableContainer, TableHead, Fab, Modal, Grid, Button, Typography, Paper, TextField} from '@material-ui/core';
import {makeStyles} from "@material-ui/core/styles";
import AddIcon from "@material-ui/icons/Add";
import {DataGrid} from '@material-ui/data-grid';
const INITIAL_USER = {
    email: "",
    full_name: ""
}

const columns = [
    { field: 'name', headerName: 'Name', flex: 0.45 },
    { field: 'email', renderCell: params => new Date(params.value).toLocaleString(), headerName: 'Email', flex: 0.45 },
    {
        width: 100,
        field: " ",
        headerName: "",
        disableClickEventBubbling: true,
        renderCell: (params) => {
          const onClick = () => {
            const api = params.api;
            const fields = api
              .getAllColumns()
              .map((c) => c.field)
              .filter((c) => c !== "__check__" && !!c);
            const thisRow = {};
            fields.forEach((f) => {
              thisRow[f] = params.getValue(f);
            });
            return alert(`You clicked ${thisRow.name}`);
          };
          return <Button onClick={onClick}>Update</Button>;
        }
    },
  ];

const useStyles= makeStyles(theme => ({
    paper: {
        position: 'absolute',
        width: '95%',
        backgroundColor: 'white',
        border: '2px solid black',
        boxShadow: "2px 2px 2px #888888",
        padding: theme.spacing(2,4,3),
        top: "20%",
        left: "2.5%"
    }
}))

export default function AttachUsers({attachedUsers, setAttachedUsers}) {
    const [newUser, setNewUser] = useState(INITIAL_USER)
    const [openModal, setOpenModal] = useState(false)
    
    const styles = useStyles();
    
    
    const handleChange = e => {
        setNewUser({ ...newUser, [e.target.name]: e.target.value, id: Date.now() })
    }
    const handleClose = e => setOpenModal(false)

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
        <div>
            <div style={{margin: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Typography variant='h9'>Add team members:</Typography>
                <Fab style={{marginLeft: 15}} onClick={_ => setOpenModal(true)} color="primary">
                    <AddIcon />
                </Fab>
            </div>

            <div className="added-users-container">
            {!!attachedUsers.length && 
                 attachedUsers.map(au => 
                    <Paper style={{marginBottom: 10, padding: '10px 30px', display: 'flex', alignItems: 'center', justifyContent: "space-between"}}>
                        <div>
                            <strong>{au.full_name}</strong>
                            <p>{au.email}</p>
                        </div>
                        <Button onClick={_ => removeUser(au.full_name)}>Remove User</Button>
                    </Paper>
                        
                )}
            </div>
            <Modal
                open={openModal}
                onClose={handleClose}
            >
                <div className={styles.paper}>
                    {!!attachedUsers.length && 
                    attachedUsers.map(au => 
                        <Paper style={{marginBottom: 10, padding: '10px 30px', display: 'flex', alignItems: 'center', justifyContent: "space-between"}}>
                            <div>
                                <strong>{au.full_name}</strong>
                                <p>{au.email}</p>
                            </div>
                            <Button onClick={_ => removeUser(au.full_name)}>Remove User</Button>
                        </Paper>
                            
                    )}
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
                        <Grid item style={{display: 'flex', flexDirection: 'column'}}>
                        
                        <Button
                            id="add-user-button"
                            type="button"
                            onClick={addUser}
                            style={{marginBottom: 20}}
                            variant="contained"
                            color="primary"
                            // className={classes.submit}
                        >Add User</Button>
                        <Button
                            id="close-modal-button"
                            type="button"
                            onClick={handleClose}
                            variant='outlined'
                            color="primary"
                            // className={classes.submit}
                        >Close X</Button>
                        </Grid>
                
                    </Grid>
                </div>
            </Modal>
        </div>
    )
}