import {useEffect, useContext} from "react";
import {useHistory, useLocation} from "react-router-dom";
import UserContext from "../contexts/UserContext";
import decodeJwt from 'jwt-decode';
import {redirectToRails} from "./helpers/rails-helpers";
import { theme, adminTheme, buildTheme } from "../themes/eptheme";

export default function CheckToken() {
    const {user, setUser, setActiveTheme} = useContext(UserContext)
    const url = window.location.href
    const history = useHistory()
    const location = useLocation()
    const storedJwt = localStorage.getItem("jwt")

    useEffect(_ => {
        const urlJwt = new URLSearchParams(location.search).get('jwt');
        const qboId = new URLSearchParams(location.search).get('qbo_id');
        const tbId = new URLSearchParams(location.search).get('tb_id') || "";
        const companyId = new URLSearchParams(location.search).get('company_id');

        if (urlJwt) {
            const decodedJwt = decodeJwt(urlJwt)
            localStorage.setItem('jwt', urlJwt)   
            setUser({...user, loggedIn: true, admin: decodedJwt.email.includes("energyprint.com")})
            if (url.includes("request")) {
                history.push("/request")
            } else if (url.includes("source_bill_files")) {
                history.push("/source_bill_files")
            } else if (url.includes("invoyage")) {
                history.push(`/invoyage/${tbId}`)
            } 
            else if (url.includes("quickbooks")) {
                
                qboId ? history.push("/quickbooks?qbo_id=" + qboId) : history.push("/quickbooks")
            } else if (url.includes("billing_portfolios")) {
                
                companyId ? history.push("/billing_portfolios/" + companyId) : history.push("/billing_portfolios")
            }
            else {
                redirectToRails();
            }
            // right now just always redirect rails traffic to checkout
        } else if (storedJwt) {
          const decodedJwt = decodeJwt(storedJwt)
          if (decodedJwt.email.includes("energyprint.com")) {
              setUser({...user, admin: true})
          }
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