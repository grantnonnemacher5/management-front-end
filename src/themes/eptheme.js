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

export const buildTheme = _ => createMuiTheme({
  palette: {
    mode: localStorage.getItem("dark-mode") || "light",
    primary: {
      main: localStorage.getItem("theme-color") || "#2f4050",
      contrastText: '#fff',
    },
    secondary: {
      main:  localStorage.getItem("theme-color") || "#2f4050",
    },
  },
})

export const adminTheme = createMuiTheme({
  palette: {
    primary: {
      main: "#2f4050",
      contrastText: '#fff',
    },
    secondary: {
      main: "#2f4050",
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
