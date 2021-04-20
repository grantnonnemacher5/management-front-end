import {useEffect, useContext} from "react";
import {useHistory, useLocation} from "react-router-dom";
import UserContext from "../contexts/UserContext";
import decodeJwt from 'jwt-decode';
export default function CheckToken() {
    const {user, setUser} = useContext(UserContext)
    const history = useHistory()
    const location = useLocation()
    const jwt = localStorage.getItem("jwt")
    useEffect(_ => {
        const jwt = new URLSearchParams(location.search).get('jwt');
        if (jwt) {
            localStorage.setItem('jwt', jwt)
            // right now just always redirect rails traffic to checkout
            history.push("/checkout")
        }
      
        else if (jwt) {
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