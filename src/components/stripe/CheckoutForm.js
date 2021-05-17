import {useState, useContext, useEffect} from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Box, TableRow, Table, TableBody, TableCell, TableContainer, TableHead, Alert, Button, Typography } from "@material-ui/core";
import './CheckoutForm.scss'
import axiosWithAuth from '../../utils/axiosWithAuth';
import UserContext from "../../contexts/UserContext";
import { loadStripe } from "@stripe/stripe-js";
import Loader from "react-loader-spinner";
import {useHistory} from 'react-router-dom';
import {redirectToRails} from "../helpers/rails-helpers";

const REDIRECT_URL = `${process.env.REACT_APP_EP_ENV_URL}`;
const DELUXE_MONTHLY_PRICE = 139.99;
const STANDARD_MONTHLY_PRICE = 99.99;

// https://stripe.com/docs/ach ach has stricter reqs
const CheckoutForm = ({buildingCount}) => {
  const history = useHistory();
  const stripe = useStripe();
  const elements = useElements();
  const NUM_BUILDINGS = buildingCount || 3; // temporary constant
  const {properties, setProperties} = useContext(UserContext);
  const [propertyTiers, setPropertyTiers] = useState({
    standard_properties: [],
    deluxe_properties: []
  })
  const [unpaidProps, setUnpaidProps] = useState(0)
  const [loading, setLoading] = useState(true)
  const [amount, setAmount] = useState(+(NUM_BUILDINGS * 99.99).toFixed(2))
  const [submitting, setSubmitting] = useState(false)
  const [price, setPrice] = useState({subtotal: 0, tax: 0, total: 0})
  const [visibleForm, setVisibleForm] = useState(false)
  const [error, setError] = useState("")
  const [totalPrice, setTotalPrice] = useState(0)
  const [success, setSuccess] = useState(false)
  const [propertyCount, setPropertyCount] = useState(0)

  useEffect(_ => {
    setUnpaidProps(properties.filter(p => p.service_tier_id === 1))
  },[properties])

  useEffect(_ => {
    setPropertyCount((propertyTiers.standard_properties.length + propertyTiers.deluxe_properties.length))
    setTotalPrice((+(propertyTiers.standard_properties.length * STANDARD_MONTHLY_PRICE).toFixed(2) + +(propertyTiers.deluxe_properties.length * DELUXE_MONTHLY_PRICE).toFixed(2)).toFixed(2))
  }, [propertyTiers])

  useEffect(_ => {
    setPrice({
      subtotal: `${(99.99 * unpaidProps.length).toFixed(2)}`,
      tax: `${(99.99 * unpaidProps.length * .08).toFixed(2)}`,
      total: (+(99.99 * unpaidProps.length * .08).toFixed(2) + +(99.99 * unpaidProps.length).toFixed(2)).toFixed(2)
    })
  },[unpaidProps])

  useEffect(_ => {
    setTimeout(_ => setLoading(false), 1000)
    setTimeout(_ => setVisibleForm(true), 1100)
    axiosWithAuth().get(`/properties/onboarding`)
    .then(r => {
        // lots more data here, can populate edit form!
        console.log(r.data)    
        setProperties(r.data)
    })
    .catch(err => console.log(err))
}, [])



  const handlePriceTier = (id, tier) => {
    if (tier === "S") {
      if (propertyTiers.standard_properties.includes(id)) return
      setPropertyTiers({
        standard_properties: [...propertyTiers.standard_properties, id],
        deluxe_properties: propertyTiers.deluxe_properties.filter(p => p !== id)
      })
    } else {
      if (propertyTiers.deluxe_properties.includes(id)) return
      setPropertyTiers({
        deluxe_properties: [...propertyTiers.deluxe_properties, id],
        standard_properties: propertyTiers.standard_properties.filter(p => p !== id)
      })
    }
    console.log(propertyTiers)
  }


  const handleSubmit = async (e) => {
    setSubmitting(true)
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const cardElement = elements.getElement(CardElement);

    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card: cardElement
    });

    if (error) {
      console.log("[error]", error);
      
      setError(error.message)
      setSubmitting(false)
    } else {
      console.log("[PaymentMethod]", paymentMethod);
      try {
        const {id} = paymentMethod
        const response = await axiosWithAuth().post("/payments/pay", {
            // pass in amount based on building count, do math here - subscription?
            properties: propertyTiers,
            currency: "USD",
            payment_method_id: id
        })
        if(response.data.success) {
            setError("")
            console.log("Successful payment")
            // history.push("/properties")
            setSuccess(true)
            setTimeout(redirectToRails, 500)
        }

        } catch (error) {
          console.log("Error", error)
          setError("Please check your card details and try again.")
          setSubmitting(false)
        }
    }
  };

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      {
      !loading && !!unpaidProps.length
      ? <div className={`${!visibleForm ? "transparent" : ""} checkout-form-body`} >
        <Typography variant='h5'>Complete onboarding:</Typography><br/>

        
        {/* <Typography variant='p'>Tax: ${price.tax}</Typography><br/>
        <Typography variant='p'>Total: ${price.total}</Typography><br/> */}
        <Table>
        <TableHead>
            <TableRow>
                <TableCell>Property</TableCell>
                <TableCell>City</TableCell>
                <TableCell >State</TableCell>
                <TableCell>Service Tier</TableCell>
            </TableRow>
            </TableHead>
            <TableBody style={{borderCollapse: "separate"}}>
            {unpaidProps.map(up => 
                <>
                <TableRow className={
                  [...propertyTiers.standard_properties, ...propertyTiers.deluxe_properties].includes(up.new_property_id) 
                    ? "highlighted-row checkout-row" 
                    : "checkout-row"}>
                    <TableCell>{up.name}</TableCell>
                    <TableCell>{up.city}</TableCell>
                    <TableCell align='right'>{up.state}</TableCell>
                    <TableCell align='right'>
                      <Button 
                      style={{borderRadius: "4px 0px 0px 4px"}}
                      onClick={_ => handlePriceTier(up.new_property_id, "S")}
                        className="button-pair-left-button" 
                        variant={propertyTiers.standard_properties.includes(up.new_property_id) ? "contained" : "outlined"}>
                        Standard
                      </Button>
                      <Button 
                      style={{borderRadius: "0 4px 4px 0"}}
                        onClick={_ => handlePriceTier(up.new_property_id, "D")}
                        className="button-pair-right-button" 
                        variant={propertyTiers.deluxe_properties.includes(up.new_property_id) ? "contained" : "outlined"}>
                        Deluxe
                      </Button>
                    </TableCell>
                    
                </TableRow>
                </>
            )}
        </TableBody>

        </Table><br/>
        {!!propertyCount && <Typography>Onboard {propertyCount} properties:</Typography>}<br/>
        {!!propertyCount && <Box style={{width: "90%"}} textAlign='right' >
          {!!propertyTiers.standard_properties.length && <><Typography variant='p'>{`${propertyTiers.standard_properties.length}`} Standard: {STANDARD_MONTHLY_PRICE}/mo = {`$${(propertyTiers.standard_properties.length * STANDARD_MONTHLY_PRICE).toFixed(2)}`}</Typography><br/></>}
          {!!propertyTiers.deluxe_properties.length && <><Typography variant='p'>{`${propertyTiers.deluxe_properties.length}`} Deluxe: {DELUXE_MONTHLY_PRICE}/mo = {`$${(propertyTiers.deluxe_properties.length * DELUXE_MONTHLY_PRICE).toFixed(2)}`}</Typography><br/></>}

          <Typography style={{fontWeight: 'bold'}} variant='p'>Total:</Typography><br/>
          <Typography variant='p'>${totalPrice}</Typography><br/>
        </Box>}
        <div className="card-entry-container">
        <CardElement  options={{
              style: {
                  base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                      color: '#aab7c4',
                  },
                  },
                  invalid: {
                  color: '#9e2146',
                  },
              },
              }}
          />
          </div>
        <br/>
        {!!error && <Alert className="form-validation-error" severity="warning">{error}</Alert>}
        <Button variant="contained" type="submit" disabled={submitting}>
          Process Payment
        </Button>
        {!!success && <Alert className="form-validation-error" severity="success">Payment successfully processed. You may close this window.</Alert>}
      </div>
      : !loading ? 
          <Typography variant='h5'>You have no onboarding properties that require payment.</Typography>
        : <Loader
              type="Oval"
              color="orange"
              height={100}
              width={100} />
      }
    </form>
  );
};
// test card number 378282246310005
export default CheckoutForm;
