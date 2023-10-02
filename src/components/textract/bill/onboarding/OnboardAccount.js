export default ({bill, setBill}) => {
  return(
    bill.utility_account_id 
      ? <h1>Account Mapped ✅</h1>
      : <h1>Create account {bill.acct_num || "<ACCT NUMBER NOT FOUND>"}</h1>
  )
}