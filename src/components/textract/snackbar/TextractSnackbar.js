import {Snackbar, Alert} from "@material-ui/core"

const TextractSnackbar = ({snackbar, setSnackbar}) => (
  <Snackbar 
    anchorOrigin={{ vertical:"top", horizontal: "right" }}
    open={!!snackbar.message} 
    autoHideDuration={snackbar.severity == "info" ? 6000 : null} 
    onClose={_ => setSnackbar({...snackbar, message: ""})}>
    <Alert styleonClose={_ => setSnackbar({...snackbar, message: ""})} severity={snackbar.severity}>
        <div style={{display: 'flex'}}>
          {snackbar.message}
          {snackbar.loader || null}
        </div>
    </Alert>
  </Snackbar>
)

export default TextractSnackbar;