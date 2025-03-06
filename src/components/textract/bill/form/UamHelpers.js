export const utilityMappings = [
  { keywords: [/tower/i], utilityType: "Tower" },
  { keywords: [/food/i], utilityType: "Organics" },
  { keywords: [/recycling|recy/i], utilityType: "Recycling" },
  { keywords: [/solar|receivedenergypayment/i], utilityType: "Solar" },
  { keywords: [/Diesel/i], utilityType: "Diesel" },
  { keywords: [/chilled/i], utilityType: "Chilled" },
  { keywords: [/hotwater/i], utilityType: "Hot Water" },
  { keywords: [/propane/i], utilityType: "Propane" },
  { keywords: [/waste\s|garbage|dumpster|landfill|sharedcontainer/i], utilityType: "Waste" },
  { keywords: [/StormWater|surfacewater|drainage|storm|cleanriversiac|riversmart|Parcel|^STRM/i], utilityType: "Storm" },
  { keywords: [/fireservice|fireline/i], utilityType: "Fireline" },
  { keywords: [/fogsurcharge|^sw\s|sewer|sewage|wastewater|w\/w|(?<!RPZ)backflow|grease|GRP|basedonwater|foodserviceest|^SWR|evaporation|sumppump/i], utilityType: "Sewer" },
  { keywords: [/foodserviceest/i], utilityType: "Storm" },
  { keywords: [/electric/i], utilityType: "Electric" },
  { keywords: [/Gas|statecarbonreductioncredit/i], utilityType: "Gas" },
  { keywords: [/Solar/i], utilityType: "Solar" },
  { keywords: [/lighting/i], utilityType: ["Lighting", "Electric"] },
  { keywords: [/sprinkler|irriga|sprinkl|fireline/i], utilityType: "Irrigation" },
  { keywords: [/water|potable|hydrant|fireline/i, /^[1-2]$/], utilityType: ["Potable", "Irrigation"] },
];

const meterNumberMatches = (li, uam, textractBill) => {
  if (!li.meter_num) return false;


  const exactMatch = [uam.meter_num, uam.um_meter_num].includes(li.meter_num) 
    && uam.utility_company_id === textractBill.utility_company_id;
  if (exactMatch) return true;

  const MIN_SIGNIFICANT_LENGTH = 7;
  
  const cleanMeterNum = (num) => (num || '').toString().replace(/[\s-\/]/g, '');
  const liMeter = cleanMeterNum(li.meter_num);
  
  if (liMeter.length < MIN_SIGNIFICANT_LENGTH) return false;

  const uamMeters = [
    cleanMeterNum(uam.meter_num),
    cleanMeterNum(uam.um_meter_num)
  ];

  const partialMatch = uamMeters.some(meter => 
    meter.length >= MIN_SIGNIFICANT_LENGTH && 
    meter.includes(liMeter)
  );

  return partialMatch && uam.utility_company_id === textractBill.utility_company_id;
};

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
  chosenUam = uams.find(uam => meterNumberMatches(li, uam, textractBill))

  chosenUam = chosenUam || uams.find(uam => uam.utility_company_id == textractBill.utility_company_id)
  chosenUam = chosenUam || uams[0]
  return chosenUam;

}