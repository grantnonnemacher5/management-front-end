import { groupBy } from "../../../../../helpers/arrayHelpers"

export const buildLineItemGroups = (function() {
  const cache = {}
  return function(gptBill, uams) {
  console.log("Building line item groups for", gptBill)
  const groupedCharges = groupBy( gptBill.charges, c => c.utility_account_meter_id )
  const groupedUsages = groupBy( gptBill.usages, u => u.utility_account_meter_id )
  console.log("groupedUsages", groupedUsages)
  const chargeUsageUamIds = [...new Set([...Object.keys(groupedCharges), ...Object.keys(groupedUsages)])].sort((a,b) => +a - +b)
  return chargeUsageUamIds.map(uamId => {

    let uam = cache[+uamId] || uams.find(uam => uam.id === +uamId);
    // uam = uam || uams[0]
    cache[+uamId] = uam
    console.log("Pairing:", uamId, uam)
    const name = !uam ? "Loading uams..." : `${uam.meter_num} ${uam.display_name} ${uam.association_type != "STANDARD" ? uam.association_type : ''}`
    return {
      name,
      utility_account_meter: uam,
      energy_type_id: uam && uam.energy_type_id,
      charges: groupedCharges[uamId] || [],
      usages: groupedUsages[uamId] || [],

  }}).sort((a,b) => a.energy_type_id - b.energy_type_id)
  }
})()