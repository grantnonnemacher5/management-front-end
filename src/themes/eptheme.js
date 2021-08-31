import { createMuiTheme } from '@material-ui/core/styles';
import orange from '@material-ui/core/colors/orange';

export const theme = createMuiTheme({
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
export const darkTheme = createMuiTheme({
  palette: {
    type: 'dark',
    primary: {
      main: orange[600],
      contrastText: '#fff',
    },
    secondary: {
      main: orange[600],
    },
  },
});
