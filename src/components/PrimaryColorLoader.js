import Loader from "react-loader-spinner";
import { useContext } from "react";
import UserContext from "../contexts/UserContext";

export default function PrimaryColorLoader({height, width}) {
  const {activeTheme} = useContext(UserContext)
  return <Loader
    style={{marginTop: 8, display: 'inline-block'}}
    color={activeTheme.palette.primary.main}
    type="Oval"
    height={height || 32}
    width={width || 32} 
  /> 
}