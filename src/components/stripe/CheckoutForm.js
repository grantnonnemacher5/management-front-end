import {useState} from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Typography } from "@material-ui/core";
import './CheckoutForm.scss'
import axiosWithAuth from '../../utils/axiosWithAuth';
// https://stripe.com/docs/ach ach has stricter reqs
const CheckoutForm = ({buildingCount}) => {
  const stripe = useStripe();
  const elements = useElements();
  const NUM_BUILDINGS = buildingCount || 3; // temporary constant
  const [amount, setAmount] = useState(+(NUM_BUILDINGS * 99.99).toFixed(2))
  const [submitting, setSubmitting] = useState(false)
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
    } else {
      console.log("[PaymentMethod]", paymentMethod);
      try {
        const {id} = paymentMethod
        console.log(`Creating a charge request for ${amount} from ${id}`)
        const response = await axiosWithAuth().post("/payments/pay", {
            // pass in amount based on building count, do math here - subscription?
            number_of_buildings: NUM_BUILDINGS,
            currency: "USD",
            payment_method_id: id
        })
        if(response.data.success) {
            console.log("Successful payment")
        }

        } catch (error) {
            console.log("Error", error)
            // handle error, inform customer
        }
    }
  };

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <Typography variant='h5'>You are about to start tracking for {NUM_BUILDINGS} buildings.</Typography><br/>
      <Typography variant='p'>$99.99/month * {NUM_BUILDINGS} = ${`${(99.99 * NUM_BUILDINGS).toFixed(2)}`}</Typography><br/>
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
      <button type="submit" disabled={submitting}>
        Pay
      </button>
    </form>
  );
};
// test card number 378282246310005
export default CheckoutForm;
