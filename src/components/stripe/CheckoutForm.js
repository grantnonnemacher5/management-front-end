import {useState, useContext, useEffect} from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Divider, TableRow, Table, TableBody, TableCell, TableContainer, TableHead, Alert, Button, Typography } from "@material-ui/core";
import './CheckoutForm.scss'
import axiosWithAuth from '../../utils/axiosWithAuth';
import UserContext from "../../contexts/UserContext";
import { loadStripe } from "@stripe/stripe-js";
import Loader from "react-loader-spinner";
import {useHistory} from 'react-router-dom';

// https://stripe.com/docs/ach ach has stricter reqs
const CheckoutForm = ({buildingCount}) => {
  const history = useHistory();
  const stripe = useStripe();
  const elements = useElements();
  const NUM_BUILDINGS = buildingCount || 3; // temporary constant
  const {properties, setProperties} = useContext(UserContext);
  const [unpaidProps, setUnpaidProps] = useState(0)
  const [loading, setLoading] = useState(true)
  const [amount, setAmount] = useState(+(NUM_BUILDINGS * 99.99).toFixed(2))
  const [submitting, setSubmitting] = useState(false)
  const [price, setPrice] = useState({subtotal: 0, tax: 0, total: 0})
  const [visibleForm, setVisibleForm] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(_ => {
    setUnpaidProps(properties.filter(p => p.service_tier_id === 1))
  },[properties])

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
            number_of_buildings: unpaidProps.length,
            currency: "USD",
            payment_method_id: id
        })
        if(response.data.success) {
            setError("")
            console.log("Successful payment")
            // history.push("/properties")
            setSuccess(true)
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
        <Typography variant='h5'>You are about to start tracking for {unpaidProps.length} building{unpaidProps.length === 1 ? "" : "s"}.</Typography><br/>
        
        {/* <Typography variant='p'>Tax: ${price.tax}</Typography><br/>
        <Typography variant='p'>Total: ${price.total}</Typography><br/> */}
        <Table>
        <TableHead>
            <TableRow>
                <TableCell>Property</TableCell>
                <TableCell>City</TableCell>
                <TableCell style={{width: 30}}>State</TableCell>
            </TableRow>
            </TableHead>
            <TableBody>
            {unpaidProps.map(up => 
                <>
                <TableRow>
                    <TableCell>{up.name}</TableCell>
                    <TableCell>{up.city}</TableCell>
                    <TableCell align='right'>{up.state}</TableCell>
                </TableRow>
                </>
            )}
        </TableBody>

        </Table><br/>
        <Typography variant='p'>$99.99/month x {unpaidProps.length} property = ${price.subtotal}</Typography><br/>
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
