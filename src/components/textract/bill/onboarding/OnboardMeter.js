export default ({bill, setBill}) => {
  return(
    bill.utility_meter_id 
      ? <h1>Meter Mapped ✅</h1>
      : <h1>Create meter {bill.meter_num || "<ACCT NUMBER NOT FOUND>"}</h1>
  )
}