import {useEffect, useContext} from "react";
import {useHistory} from "react-router-dom";
import UserContext from "../contexts/UserContext";
import decodeJwt from 'jwt-decode';
export default function CheckToken() {
    const {user, setUser} = useContext(UserContext)
    const history = useHistory()
    const jwt = localStorage.getItem("jwt")
    useEffect(_ => {
      if (jwt) {
          const decodedJwt = decodeJwt(jwt)
          if (decodedJwt.exp < (Date.now() / 1000)) {
              localStorage.removeItem('jwt')
              setUser({...user, loggedIn: false})
              history.push('/login?expired=true')
          }
      }
  },[])

    return(
        <div className="token-checker-component"></div>
    )
}