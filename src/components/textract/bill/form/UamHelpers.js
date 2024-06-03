export const utilityMappings = [
  { keywords: [/fogsurcharge|^sw\s|sewer|wastewater|w\/w|backflow|grease/i], utilityType: "Sewer" },
  { keywords: [/StormWater|surfacewater|drainage|storm|cleanriversiac|riversmart/i], utilityType: "Storm" },
  { keywords: [/electric/i], utilityType: "Electric" },
  { keywords: [/Gas/], utilityType: "Gas" },
  { keywords: [/lighting/i], utilityType: ["Lighting", "Electric"] },
  { keywords: [/sprinkler|irriga/i], utilityType: "Irrigation" },
  { keywords: [/fireservice|fireline/i], utilityType: "Fireline" },
  { keywords: [/water|potable/i, /^[1-2]$/], utilityType: ["Potable", "Irrigation"] },
  { keywords: [/recycling|recy/i], utilityType: "Recycling" },
  { keywords: [/waste|garbage|dumpster|landfill|sharedcontainer/i], utilityType: "Waste" },
];

const meterNumberMatches = (li, uam, textractBill) => {
  if(!li.meter_num) return false
  return [uam.meter_num, uam.um_meter_num].includes(li.meter_num) && uam.utility_company_id == textractBill.utility_company_id
}

export function findMatchingUtility(li, uams, textractBill) {
  let chosenUam;
  if (!li.description) return uams[0]
  for (const mapping of utilityMappings) {
    const { keywords, utilityType } = mapping;
    if (keywords.some(keyword => keyword.test(li.description.replace(/\s/g, "")))) {
      let chosenUam;

      const utilityTypes = Array.isArray(utilityType) ? utilityType : [utilityType];

      for (const type of utilityTypes) {
        chosenUam = uams.find(uam => uam.display_name.includes(type) && meterNumberMatches(li, uam, textractBill));
        if (chosenUam) return chosenUam;

        chosenUam = uams.find(uam => uam.display_name.includes(type));
        if (chosenUam) return chosenUam;
      }
    }
  }
  console.log("Done with mapping regex loop. chosenUam:", chosenUam)
  chosenUam = uams.find(uam => meterNumberMatches(li, uam, textractBill))
  console.log("Done looking for meter number match. ChosenUam:", chosenUam)
  chosenUam = chosenUam || uams.find(uam => uam.utility_company_id == textractBill.utility_company_id)
  console.log("Done looking for company match. ChosenUam:", chosenUam)
  if (chosenUam) return chosenUam;♂
  return uams[0];
}