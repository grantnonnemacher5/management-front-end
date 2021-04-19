import {useEffect, useContext} from "react";
import {useHistory} from "react-router-dom";
import axiosWithAuth from "../utils/axiosWithAuth";
import UserContext from "../contexts/UserContext";
export default function CheckToken() {
    const {user, setUser} = useContext(UserContext)
    const history = useHistory()
    useEffect(_ => {
      if (localStorage.getItem("jwt")) {
          axiosWithAuth().get(`${process.env.REACT_APP_EP_API_URL}/auth/checktoken`)
          .then(r => {
            console.log(r)
            if (r.status === 401) {
              localStorage.removeItem('jwt')
              setUser({...user, loggedIn: false})
              history.push('/login?expired=true')
            }
          })
          .catch(err => console.log(err))
      }
  },[])

    return(
        <div className="token-checker-component"></div>
    )
}