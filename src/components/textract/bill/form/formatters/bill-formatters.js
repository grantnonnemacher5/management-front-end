import { groupBy } from "../../../../../helpers/arrayHelpers"

export function buildLineItemGroups(gptBill, uams) {
  const groupedCharges = groupBy( gptBill.charges , c => c.utility_account_meter_id )
  const groupedUsages = groupBy( gptBill.usages , u => u.utility_account_meter_id )
  const chargeUsageUamIds = [...new Set([...Object.keys(groupedCharges), ...Object.keys(groupedUsages)])].sort((a,b) => +a - +b)
  return chargeUsageUamIds.map(uamId => {
    const uam = uams.find(uam => uam.id === +uamId);
    if (!uam) console.log(`${uamId} not found`)
    const name = !uam ? "Loading uams..." : `${uam.meter_num} ${uam.display_name} ${uam.association_type != "STANDARD" ? uam.association_type : ''}`
    return {
      name,
      utility_account_meter: uams.find(uam => uam.id === +uamId),
      charges: groupedCharges[uamId] || [],
      usages: groupedUsages[uamId] || [],

  }})
}