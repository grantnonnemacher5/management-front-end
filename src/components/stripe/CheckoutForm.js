import {useState, useContext, useEffect} from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Divider, Link, TextField, Box, TableRow, Table, TableBody, TableCell, TableHead, Alert, Button, Typography } from "@material-ui/core";
import './CheckoutForm.scss'
import axiosWithAuth from '../../utils/axiosWithAuth';
import UserContext from "../../contexts/UserContext";
import Loader from "react-loader-spinner";
import stripelogo from "../../images/branding/stripelogo.png"
import cardlogos from "../../images/branding/credit_card_logos_10.gif"
import {useHistory} from 'react-router-dom';
import {redirectToRails} from "../helpers/rails-helpers";
import {formatPhoneNumber} from "../../helpers/formatters";
import {getDateInOneMonth, getDateInTwelveMonths} from "../helpers/date-helpers";
import Collapse from '@material-ui/core/Collapse';


import {
  DELUXE_MONTHLY_PRICE,
  STANDARD_MONTHLY_PRICE,
  ECONOMY_MONTHLY_PRICE,
  ADDITIONAL_METER_PRICE,
  PER_METER_ONBOARDING_FEE
} from '../../constants/prices'

// https://stripe.com/docs/ach ach has stricter reqs
const CheckoutForm = ({buildingCount}) => {
  const INITIAL_PROPERTY_TIERS = {
    economy_properties: [],
    standard_properties: [],
    deluxe_properties: []
  };
  const stripe = useStripe();
  const elements = useElements();
  const {properties, setProperties} = useContext(UserContext);
  const [coupons, setCoupons] = useState([])
  const [propertyTiers, setPropertyTiers] = useState(INITIAL_PROPERTY_TIERS)
  const [unpaidProps, setUnpaidProps] = useState([])
  const [loading, setLoading] = useState(true)
  const [timedLoading, setTimedLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [visibleForm, setVisibleForm] = useState(true)
  const [error, setError] = useState("")
  const [totalPriceBeforeDiscount, setTotalPriceBeforeDiscount] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)
  const [priceAfter12Months, setPriceAfter12Months] = useState(0)
  const [success, setSuccess] = useState(false)
  const [propertyCount, setPropertyCount] = useState(0)
  const [totalAdditionalMeters, setTotalAdditionalMeters] = useState(0)
  const [totalMeters, setTotalMeters] = useState(0);
  const [existingBillablePropertyCount, setExistingBillablePropertyCount] = useState(0);
  const [allSelectedPropertyIds, setAllSelectedPropertyIds] = useState([])
  const [activeDiscount, setActiveDiscount] = useState(1);
  const [activeCoupon, setActiveCoupon] = useState(null)
  const [newPaidPropCount, setNewPaidPropCount] = useState(0)
  const [openCart, setOpenCart] = useState(false)
  const [isGreen, setIsGreen] = useState("")
  const [formData, setFormData] = useState({
    phone: "",
    name: "",
    street: "",
    city: "",
    state: ""
  })

  const isValidPhone = str => !!str.replace(/[^\d]/g, "").match(/\d{10}/)

  const countMeters = arr => {
    return arr.reduce((acc, prop) => acc + properties.find(p => p.new_property_id === prop).meter_count , 0)
  }

  const getDiscountMultiplicandFromPropertyCount = c => {
    return +c < 10 
              ? 1
              : c < 50 
                ? .95
                : c < 100
                  ? .9
                  : .85
  }
  
  // default props to standard
  useEffect(_ => {
    setPropertyTiers({...INITIAL_PROPERTY_TIERS, standard_properties: unpaidProps.map(p => p.new_property_id)})
  }, [unpaidProps])

  useEffect(_ => {
    setActiveDiscount(getDiscountMultiplicandFromPropertyCount(propertyCount))
    const percentOff = +(1 - getDiscountMultiplicandFromPropertyCount(propertyCount)).toFixed(2) * 100
    console.log('percentOff', percentOff)
    setActiveCoupon(coupons.find(c => c.percent_off === percentOff))

  }, [propertyCount, coupons])

  useEffect(_ => {
    setTotalPrice( +(totalPriceBeforeDiscount * activeDiscount).toFixed(2) )

  }, [totalPriceBeforeDiscount, activeDiscount])


  useEffect(_ => {
    const { standard_properties, economy_properties, deluxe_properties}  = propertyTiers
    var paidProps = standard_properties.length + economy_properties.length + deluxe_properties.length;
    setNewPaidPropCount(paidProps)
    const count = Object.keys(propertyTiers).map(key => propertyTiers[key].length ).reduce( (a,v) => a+v , 0 )
    setPropertyCount( count + existingBillablePropertyCount )

    const newProperties = properties.map(p => {
      return {
        ...p, 
        additionalMeters: deluxe_properties.includes(p.new_property_id) && p.meter_count > 6
          ? p.meter_count - 6
          : standard_properties.includes(p.new_property_id) & p.meter_count > 4
          ? p.meter_count - 4
            : economy_properties.includes(p.new_property_id) & p.meter_count > 2
            ? p.meter_count - 2
            : 0
      }
    }) 
    setProperties(newProperties)
    const newAdditionalMeters = newProperties.reduce((t, i) => i.additionalMeters + t, 0) || 0;
    setTotalAdditionalMeters(newAdditionalMeters)
    setTotalMeters(countMeters(economy_properties) + countMeters(standard_properties) + countMeters(deluxe_properties)) 
    const priceWithoutOnboardingFee = +(+(standard_properties.length * STANDARD_MONTHLY_PRICE).toFixed(2) 
    + +(deluxe_properties.length * DELUXE_MONTHLY_PRICE).toFixed(2)
    + +(economy_properties.length * ECONOMY_MONTHLY_PRICE).toFixed(2)
    + +(newAdditionalMeters * ADDITIONAL_METER_PRICE).toFixed(2) )
    setPriceAfter12Months(priceWithoutOnboardingFee)
    setTotalPriceBeforeDiscount(priceWithoutOnboardingFee + +((countMeters(economy_properties) + countMeters(standard_properties) + countMeters(deluxe_properties)) * PER_METER_ONBOARDING_FEE).toFixed(2))
    setAllSelectedPropertyIds([...standard_properties, ...economy_properties, ...deluxe_properties])
  }, [propertyTiers])



  useEffect(_ => {
    setTimeout(_ => setVisibleForm(true), 1100)
    setTimeout(_ => setOpenCart(true), 1400)
    setTimeout(_ => setIsGreen("green-row"), 1500)
    setTimeout(_ => setTimedLoading(false), 1000)
    axiosWithAuth().get("/payments/coupons")
    .then(r => {
      console.log("coupons", r)
      setCoupons(r.data)
    }).catch(err => console.log(err))
    axiosWithAuth().get(`/properties/onboarding`)
    .then(r => {
      setProperties(r.data)
      setUnpaidProps(r.data.filter(p => p.service_tier_id === 1 /* && p.workflow_state !== "rejected" */ ))
        if (r.data && r.data[0] && r.data[0].billable_property_count) {
          setExistingBillablePropertyCount(r.data[0].billable_property_count)
        }
      setLoading(false)
    })
    .catch(err => console.log(err))
}, [])

  const handlePriceTier = (id, tier) => {
    const {deluxe_properties, standard_properties, economy_properties} = propertyTiers;
    if (tier === "E") {
      if (economy_properties.includes(id)) return
      setPropertyTiers({
        deluxe_properties: deluxe_properties.filter(p => p !== id),
        standard_properties: standard_properties.filter(p => p !== id),
        economy_properties: [...economy_properties, id]
      })
    }
    else if (tier === "S") {
      if (standard_properties.includes(id)) return
      setPropertyTiers({
        deluxe_properties: deluxe_properties.filter(p => p !== id),
        standard_properties: [...standard_properties, id],
        economy_properties: economy_properties.filter(p => p !== id)
      })
    } else {
      if (deluxe_properties.includes(id)) return
      setPropertyTiers({
        deluxe_properties: [...deluxe_properties, id],
        standard_properties: standard_properties.filter(p => p !== id),
        economy_properties: economy_properties.filter(p => p !== id)
      })
    }
  }

  const handleChange = e => setFormData({...formData, [e.target.name]: e.target.value});
  const handlePhoneChange = e => setFormData({...formData, phone: formatPhoneNumber(e.target.value)});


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
      
      setError(error.message)
      setSubmitting(false)
    } else {
      try {
        const {id} = paymentMethod;
        const receiptData = {
          first_charge_date: getDateInOneMonth(),
          additional_meter_count:  totalAdditionalMeters,
          total_meter_count: totalMeters,
          total_price_before_discount: totalPriceBeforeDiscount,
          active_discount: activeDiscount,
          total_price: totalPrice,
          price_after_12_months: priceAfter12Months,
        }
        const response = await axiosWithAuth().post("/payments/pay", {
            properties: propertyTiers,
            currency: "USD",
            payment_method_id: id,
            formData,
            additionalMeterCount: totalAdditionalMeters,
            totalMeterCount: totalMeters,
            receiptData
        })
        if(response.data.success) {
            setError("")
            console.log("Successful payment")
            setSuccess(true)
              
            setTimeout(redirectToRails(`&paid=${newPaidPropCount}`), 500)
        }

        } catch (error) {
          console.log("Error on Stripe Payment:", error)
          setError("Please check your card details and try again.")
          setSubmitting(false)
        }
    }
  };

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      {
        !loading && !timedLoading && !!unpaidProps.length
        ? <div className={`${!visibleForm ? "transparent" : ""} checkout-form-body`} >
        <Alert style={{margin: '0 auto', width: '90%', textAlign: 'left'}} severity='info'><strong>Almost done!</strong> After this step, we'll begin entering your historical bill data.</Alert><br/>
        <Typography style={{fontWeight: 600}} variant='p'>Select Subscription Levels: (<Link target="_blank" rel="noopener noreferrer" href="https://energyprint.com/pricing">What's this?</Link>)</Typography><br/>
        <Table>
        <TableHead>
            <TableRow>
                <TableCell>Property</TableCell>
                <TableCell>City</TableCell>
                <TableCell style={{width: 32}} align='right' >State</TableCell>
                <TableCell align='right'>Meter Count</TableCell>
                <TableCell align='center'>Subscription Level</TableCell>
            </TableRow>
            </TableHead>
            <TableBody style={{borderCollapse: "separate"}}>
            {unpaidProps.map(up => 
                <>
                <TableRow className={
                  allSelectedPropertyIds.includes(up.new_property_id) 
                    ? "highlighted-row checkout-row" 
                    : "checkout-row"}>
                    <TableCell>{up.name}</TableCell>
                    <TableCell>{up.city}</TableCell>
                    <TableCell align='right'>{up.state}</TableCell>
                      <TableCell align='right'>{up.meter_count}</TableCell>
                    <TableCell align='right'>
                      <div className="button-group">
                        <Button 
                        style={{borderRadius: "4px 0px 0px 4px"}}
                        onClick={_ => handlePriceTier(up.new_property_id, "E")}
                          className="button-group-left-button" 
                          variant={propertyTiers.economy_properties.includes(up.new_property_id) ? "contained" : "outlined"}>
                          Economy
                        </Button>
                        <Button 
                        style={{borderRadius: "0px 0px 0px 0px"}}
                        onClick={_ => handlePriceTier(up.new_property_id, "S")}
                          className="button-group-center-button" 
                          variant={propertyTiers.standard_properties.includes(up.new_property_id) ? "contained" : "outlined"}>
                          Standard
                        </Button>
                        <Button 
                        style={{borderRadius: "0 4px 4px 0"}}
                          onClick={_ => handlePriceTier(up.new_property_id, "D")}
                          className="button-group-right-button" 
                          variant={propertyTiers.deluxe_properties.includes(up.new_property_id) ? "contained" : "outlined"}>
                          Deluxe
                        </Button>
                      </div>
                    </TableCell>
                    
                </TableRow>
                </>
            )}
        </TableBody>

        </Table><br/>
        {!!allSelectedPropertyIds.length && 
        <>
          <Typography>Onboard {allSelectedPropertyIds.length} propert{allSelectedPropertyIds.length === 1 ? "y" : "ies"}:</Typography><br/>
          <Collapse in={openCart} >
            <Table style={{maxWidth: 700, margin: "0 auto", border: '1px solid black', borderCollapse: 'separate'}}>
              <TableHead>
                <TableRow>
                  <TableCell>Subscription</TableCell>
                  <TableCell style={{width: 75}} align='right' >Price</TableCell>
                  <TableCell style={{width: 60}} align='right'>Quantity</TableCell>
                  <TableCell style={{width: 75}} align='right'>Charge</TableCell>
                </TableRow>
              </TableHead>
              <TableBody style={{borderCollapse: "separate"}}>
          
                  {!!propertyTiers.economy_properties.length && <TableRow className="checkout-row">
                      <TableCell>Economy Property</TableCell>
                      <TableCell align='right'>${ECONOMY_MONTHLY_PRICE.toFixed(2)}</TableCell>
                      <TableCell align='right'>{propertyTiers.economy_properties.length}</TableCell>
                      <TableCell align='right'>${(propertyTiers.economy_properties.length * ECONOMY_MONTHLY_PRICE).toFixed(2) }</TableCell>
                  </TableRow>}
                  {!!propertyTiers.standard_properties.length && <TableRow className="checkout-row">
                      <TableCell>Standard Property</TableCell>
                      <TableCell align='right'>${STANDARD_MONTHLY_PRICE.toFixed(2)}</TableCell>
                      <TableCell align='right'>{propertyTiers.standard_properties.length}</TableCell>
                      <TableCell align='right'>${(propertyTiers.standard_properties.length * STANDARD_MONTHLY_PRICE).toFixed(2) }</TableCell>
                  </TableRow>}
                  {!!propertyTiers.deluxe_properties.length && <TableRow className="checkout-row">
                      <TableCell>Deluxe Property</TableCell>
                      <TableCell align='right'>${DELUXE_MONTHLY_PRICE.toFixed(2)}</TableCell>
                      <TableCell align='right'>{propertyTiers.deluxe_properties.length}</TableCell>
                      <TableCell align='right'>${(propertyTiers.deluxe_properties.length * DELUXE_MONTHLY_PRICE).toFixed(2) }</TableCell>
                  </TableRow>}
                  {!!totalAdditionalMeters && <TableRow className="checkout-row">
                      <TableCell>Additional Meter</TableCell>
                      <TableCell align='right'>${ADDITIONAL_METER_PRICE.toFixed(2)}</TableCell>
                      <TableCell align='right'>{totalAdditionalMeters}</TableCell>
                      <TableCell align='right'>${ (totalAdditionalMeters * ADDITIONAL_METER_PRICE).toFixed(2) }</TableCell>
                  </TableRow>}
                  {!!totalMeters && <TableRow className="checkout-row">
                      <TableCell>
                        History Retrieval Fee - Per meter<br/>
                        Per month, for 12 months<br/>
                        <em>(fee drops off after {getDateInTwelveMonths()})</em>
                      </TableCell>
                      <TableCell align='right'>${PER_METER_ONBOARDING_FEE.toFixed(2)}</TableCell>
                      <TableCell align='right'>{totalMeters}</TableCell>
                      <TableCell align='right'>${ (totalMeters * PER_METER_ONBOARDING_FEE).toFixed(2) }</TableCell>
                  </TableRow>}
                  <Divider />
                  {activeDiscount !== 1 
                    && 
                    <>
                    <TableRow className="checkout-row">
                      <TableCell>Subtotal</TableCell>
                      <TableCell align='right'></TableCell>
                      <TableCell align='right'></TableCell>
                      <TableCell align='right'>${ totalPriceBeforeDiscount.toFixed(2) }</TableCell>
                    </TableRow>
                    <TableRow className={`checkout-row ${isGreen}`}>
                      <TableCell>Discount</TableCell>
                      <TableCell align='right'></TableCell>
                      <TableCell align='right'>{ activeCoupon ? activeCoupon.name : "" }</TableCell>
                      <TableCell align='right'>-${ (totalPriceBeforeDiscount - (totalPriceBeforeDiscount * activeDiscount) ).toFixed(2) }</TableCell>
                    </TableRow>
                  </>
                  }
                  {totalPriceBeforeDiscount > 0 && 
                  <>
                    <TableRow className="checkout-row">
                        <TableCell colspan={1}><strong>Total:</strong></TableCell>
                        <TableCell colspan={3} align='right'>
                          ${ totalPrice.toFixed(2) }/month<br/>
                          First charge on {getDateInOneMonth()}
                        </TableCell>
                    </TableRow>
                  </>  
                  }
        
              </TableBody>

          </Table>
         </Collapse>
        </>}
        
        <div className="card-entry-container">
        <Typography style={{marginBottom: 20}} variant="h5">Billing Details</Typography>
        <div className="form-input-pair">
          <label style={{display: "none"}}>Name on Card:</label>  
          <input
              variant="standard"
              margin="normal"
              required
              fullWidth
              id="name"
              label="Name on Card"
              name="name"
              placeholder="Name on Card"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              />
          <label style={{display: "none"}}>Phone Number:</label>  
          <input
              variant="standard"
              margin="normal"
              required
              fullWidth
              id="phone"
              label="Phone Number"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handlePhoneChange}
              autoComplete="phone"
          />
        </div>
        <hr/>

        <div className="form-input-pair street-line-2">
        <label style={{display: "none"}}>Street Address:</label>  
          <input
              className="street-input"
              variant="standard"
              margin="normal"
              required
              fullWidth
              id="street"
              label="Street Address"
              name="street"
              placeholder="Street Address"
              value={formData.street}
              onChange={handleChange}
              autoComplete="street"
            />
          <label style={{display: "none"}}>City:</label>  
          <input
            className="city-input"
              variant="standard"
              margin="normal"
              required
              fullWidth
              id="city"
              label="City"
              name="city"
              placeholder="City"
              value={formData.city}
              onChange={handleChange}
              autoComplete="city"
              />
          <label style={{display: "none"}}>State:</label>  
          <input
              className="state-input"
              variant="standard"
              margin="normal"
              required
              fullWidth
              id="state"
              label="State"
              name="state"
              placeholder="State"
              value={formData.state}
              onChange={handleChange}
              autoComplete="state"
              maxlength={2}
              />

        </div>
        <hr/>


        
        <CardElement  options={{
              style: {
                  base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#666',
                  },
                  },
                  invalid: {
                    color: '#9e2146',
                  },
              },
              }}
          />
          <hr/>
          <h5 className="payment-info" style={{textAlign: "left", margin: '20px 0px 0px 0'}}>Powered by 
            <img className='payment-icon stripe-icon'
              src={stripelogo}/> 
            <img className='payment-icon card-icons' src={cardlogos}/>
          </h5> 
          </div>
        <br/>
        {!!error && <Alert className="form-validation-error" severity="warning">{error}</Alert>}
        <Button 
        variant="contained" 
        type="submit" 
        disabled={submitting || 
                  !isValidPhone(formData.phone) || 
                  !formData.name || 
                  !formData.street ||
                  !formData.city ||
                  !formData.state ||
                  ( !propertyTiers.economy_properties.length && !propertyTiers.standard_properties.length && !propertyTiers.deluxe_properties.length) || 
                    submitting
        }>
          Process Payment
        </Button>
        {!!success && <Alert className="form-validation-error" severity="success">Payment successfully processed. <Link onClick={_ => redirectToRails(`&paid=${newPaidPropCount}`)} >Redirecting you...</Link></Alert>}
        <Loader
            style={{transition: '.2s', opacity: submitting && !success ? 1 : 0, position: 'relative', display: 'inline', top: 16, left: 10}}
            type="Grid"
            color="orange"
            height={40}
            width={40} /> 
      </div>
      : !loading && !timedLoading ? 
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
export default CheckoutForm;
