import OnboardAccount from "./OnboardAccount"
import OnboardCompany from "./OnboardCompany"
import OnboardMeter from "./OnboardMeter"

export default ({bill, setBill}) => {
  return(
    <div className='onboarding-form'>
      <OnboardCompany bill={bill} setBill={setBill} />
      <OnboardAccount bill={bill} setBill={setBill} />
      <OnboardMeter bill={bill} setBill={setBill} />

    </div>
  )
}