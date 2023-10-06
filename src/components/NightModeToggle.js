import {useState} from "react"
import Brightness7Icon from '@material-ui/icons/Brightness7'; // Sun icon
import Brightness2Icon from '@material-ui/icons/Brightness2'; // Moon icon
export default ({ handleDarkModeToggle, activeTheme }) => {

  return(
    activeTheme.palette.mode == "dark" ? <Brightness7Icon onClick={_ => handleDarkModeToggle("light")} /> : <Brightness2Icon onClick={_ => handleDarkModeToggle("dark")} />  
  )
}