import { createTheme } from '@material-ui/core/styles';
import orange from '@material-ui/core/colors/orange';

const theme = createTheme({
  palette: {
    primary: {
      main: orange[600],
      contrastText: '#fff',
    },
    secondary: {
      main: orange[600],
    },
  },
});

export default theme;