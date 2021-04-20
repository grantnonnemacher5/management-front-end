import {useEffect, useContext} from "react";
import {useHistory, useLocation} from "react-router-dom";
import UserContext from "../contexts/UserContext";
import decodeJwt from 'jwt-decode';
export default function CheckToken() {
    const {user, setUser} = useContext(UserContext)
    const history = useHistory()
    const location = useLocation()
    const storedJwt = localStorage.getItem("jwt")
    useEffect(_ => {
        const urlJwt = new URLSearchParams(location.search).get('jwt');
        if (urlJwt) {
            localStorage.setItem('jwt', urlJwt)
            setUser({...user, loggedIn: true})
            // right now just always redirect rails traffic to checkout
            history.push("/checkout")
        } else if (storedJwt) {
          const decodedJwt = decodeJwt(storedJwt)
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