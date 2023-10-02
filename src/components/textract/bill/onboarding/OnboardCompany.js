export default ({bill, setBill}) => {
  return(
    bill.utility_company_id 
      ? <h1>{bill.utility_company_name} Exists ✅</h1>
      : <h1>Create utility company {bill.utility_company_name}</h1>
  )
}