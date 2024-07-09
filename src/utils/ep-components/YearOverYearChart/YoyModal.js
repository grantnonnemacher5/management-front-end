import { Modal, Paper, Typography, makeStyles, Checkbox, FormControlLabel, FormControl, InputLabel, Select, MenuItem, Button, TextField, IconButton, Grid } from "@material-ui/core";
import { useState, useEffect, useContext } from 'react';
import ContentCopyIcon from '@material-ui/icons/FileCopy';
import CloseIcon from '@material-ui/icons/Close';
import {resizeIframeScript} from "./shareable-helpers"
import WidgetContext from "../../../contexts/WidgetContext";
const useStyles = makeStyles(theme => ({
  paper: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    minWidth: 400,
    maxWidth: 800,
    backgroundColor: theme.palette.background.paper,
    padding: theme.spacing(4),
    outline: 'none',
    paddingTop: 26
  },
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
    width: '100%',
  },
  codeBlock: {
    fontFamily: 'monospace',
    backgroundColor: theme.palette.mode == 'dark' ? '#444' : theme.palette.grey[200],
    padding: theme.spacing(1),
    borderRadius: theme.shape.borderRadius,
    overflowX: 'auto',
    whiteSpace: 'pre',
  }
}));

export default function YoyModal(props) {
  const classes = useStyles();
  const {properties} = useContext(WidgetContext)
  const [form, setForm] = useState({
    propertySelect: true, 
    includeFYSelect: false,
    selectedPropertyIds: [],
    includeCosts: false,
    includeUsage: true
  });

  const [shareables, setShareables] = useState({
    link: "placeholder link",
    iframe: "<iframe id='embedded-react-app' src='https://qa-management.energyprint.com/widgets/yearoveryear'></iframe>"
  })

  const buildLink = form => {
    const queryString = Object.entries(form)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    return `${process.env.REACT_APP_URL}/widgets/yearoveryear?${queryString}`;
  }

  const buildIframe = form => `<iframe src='${buildLink(form)}'></iframe>${resizeIframeScript}`;

  useEffect(_ => {
    const link = buildLink(form)
    const iframe = buildIframe(form)
    setShareables({
      link, 
      iframe 
    })
  },[form])

  const handleSelectAll = () => {
    setForm(prevState => ({...prevState, selectedPropertyIds: properties.map(p => p.id)}));
  };

  useEffect(() => {
    handleSelectAll();
  }, [properties]);

  const handleCheckboxChange = e => setForm(prevState => ({ ...prevState, [e.target.name]: e.target.checked}))
  const handleFormChange = e => setForm(prevState => ({ ...prevState, [e.target.name]: e.target.value}))

  const handleCopy = str => {
    navigator.clipboard.writeText(str);
  };


  return (
    <Modal
      {...props}
      aria-labelledby="yoy-modal-title"
      aria-describedby="yoy-modal-description"
    >
      <Paper className={classes.paper}>
        <IconButton
          style={{ position: 'absolute', right: '10px', top: '10px' }}
          onClick={props.onClose}
        >
          <CloseIcon />
        </IconButton>
        <Typography variant="h6" id="yoy-modal-title">
          Share
        </Typography>
        <Typography paragraph id="yoy-modal-description">
          Share your year-over-year utility data analysis by sending it to collaborators or embedding it within your own applications, with control over which property data is included.
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={<Checkbox name="propertySelect" checked={form.propertySelect} />}
              label="Include Property Select"
              onChange={handleCheckboxChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={<Checkbox name="includeFYSelect" checked={form.includeFYSelect} />}
              label="Include Fiscal Year Selector"
              onChange={handleCheckboxChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={<Checkbox name="includeCosts" checked={form.includeCosts} />}
              label="Share Cost Data"
              onChange={handleCheckboxChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={<Checkbox name="includeUsage" checked={form.includeUsage} />}
              label="Share Usage Data"
              onChange={handleCheckboxChange}
            />
          </Grid>
        </Grid>

        <FormControl className={classes.formControl}>
          <InputLabel id="property-select-label">Select Properties</InputLabel>
          <Select
            labelId="property-select-label"
            id="property-select"
            multiple
            value={form.selectedPropertyIds}
            onChange={handleFormChange}
            name="selectedPropertyIds"
            renderValue={(selected) => properties.filter(prop => selected.includes(prop.id)).map(prop => prop.name).join(', ')}
          >
            {properties.map(property => (
              <MenuItem key={property.id} value={property.id}>
                <Checkbox checked={form.selectedPropertyIds.includes(property.id)} />
                {property.name}
              </MenuItem>
            ))}
          </Select>
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '10px' }}>
            <Button variant="contained" color="primary" onClick={handleSelectAll}>
              Select All
            </Button>
            &nbsp;
            <Button variant="outlined" color="secondary" onClick={() => setForm(prevState => ({ ...prevState, selectedPropertyIds: [] }))}>
              Select None
            </Button>
          </div>
        </FormControl>

        <div style={{ minHeight: 270}}>
          {form.selectedPropertyIds.length ? (
            <div>
              <Typography variant='h5' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Shareable Link:
                <IconButton onClick={() => handleCopy(shareables.link)} color="primary">
                  <ContentCopyIcon />
                </IconButton>
              </Typography>
              <Typography variant="body2" className={classes.codeBlock} style={{ maxHeight: '100px', overflowY: 'auto' }}>
                {shareables.link}
              </Typography>
              <Typography variant='h5' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Embed Code:
                <IconButton onClick={() => handleCopy(shareables.iframe)} color="primary">
                  <ContentCopyIcon />
                </IconButton>
              </Typography>
              <Typography variant="body2" className={classes.codeBlock} style={{ maxHeight: '100px', overflowY: 'auto' }}>
                {shareables.iframe}
              </Typography>
            </div>
          ) : (
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 270}}>
              <Typography variant="h6" style={{ textAlign: 'center' }}>
                Select a Property
              </Typography>
            </div>
        )}
      </div>
      </Paper>
    </Modal>
  )
}
