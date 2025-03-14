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


export function findMatchingUtility(li, uams, textractBill, isSupplyDistroBill) {
  if (!li.description || !uams || uams.length === 0) return uams[0];

  const isSupplyDescription = /supply/i.test(li.description.replace(/\s/g, ""));
  const isDistributionDescription = /distribution/i.test(li.description.replace(/\s/g, ""));
  
  const isActive = uam => ["Active", "Onboarding"].includes(uam.status);

  // Helper function to find UAMs with priority for SUPPLY or DISTRIBUTION association
  const findUamWithType = (utilityTypes) => {
    let chosenUam;

    // First priority: exact meter match with matching association type
    if (isSupplyDescription) {
      for (const type of utilityTypes) {
        chosenUam = uams.find(uam => 
          isActive(uam) && 
          uam.display_name.includes(type) && 
          uam.association_type === "SUPPLY" && 
          meterNumberMatches(li, uam, textractBill)
        );
        if (chosenUam) return chosenUam;
      }
    }
    if (isDistributionDescription) {
      for (const type of utilityTypes) {
        chosenUam = uams.find(uam => 
          isActive(uam) && 
          uam.display_name.includes(type) && 
          uam.association_type === "DISTRIBUTION" && 
          meterNumberMatches(li, uam, textractBill)
        );
        if (chosenUam) return chosenUam;
      }
    }

    // Second priority: exact meter match regardless of association
    for (const type of utilityTypes) {
      chosenUam = uams.find(uam => 
        isActive(uam) && // Added isActive here
        uam.display_name.includes(type) && 
        meterNumberMatches(li, uam, textractBill)
      );
      if (chosenUam) return chosenUam;
    }

    // Third priority: type match with matching association type
    if (isSupplyDescription) {
      for (const type of utilityTypes) {
        chosenUam = uams.find(uam => 
          isActive(uam) && 
          uam.display_name.includes(type) && 
          uam.association_type === "SUPPLY"
        );
        if (chosenUam) return chosenUam;
      }
    }
    if (isDistributionDescription) {
      for (const type of utilityTypes) {
        chosenUam = uams.find(uam => 
          isActive(uam) && 
          uam.display_name.includes(type) && 
          uam.association_type === "DISTRIBUTION"
        );
        if (chosenUam) return chosenUam;
      }
    }

    // Fourth priority: any type match
    for (const type of utilityTypes) {
      chosenUam = uams.find(uam => 
        isActive(uam) && 
        uam.display_name.includes(type)
      );
      if (chosenUam) return chosenUam;
    }

    return uams.find(uam => isActive(uam)); // Return any active UAM, no fallback to inactive
  };

  // Check utility mappings
  for (const mapping of utilityMappings) {
    const { keywords, utilityType } = mapping;
    if (keywords.some(keyword => keyword.test(li.description.replace(/\s/g, "")))) {
      const utilityTypes = Array.isArray(utilityType) ? utilityType : [utilityType];
      const matchedUam = findUamWithType(utilityTypes);
      if (matchedUam) return matchedUam;
    }
  }

  // Fallbacks
  let chosenUam = uams.find(uam => 
    isActive(uam) && // Added isActive
    meterNumberMatches(li, uam, textractBill)
  );
  if (!chosenUam) {
    if (isSupplyDescription) {
      chosenUam = uams.find(uam => 
        isActive(uam) && // Added isActive
        uam.association_type === "SUPPLY"
      );
    } else if (isDistributionDescription) {
      chosenUam = uams.find(uam => 
        isActive(uam) && // Added isActive
        uam.association_type === "DISTRIBUTION"
      );
    }
  }
  if (!chosenUam) {
    chosenUam = uams.find(uam => 
      isActive(uam) && // Added isActive
      uam.utility_company_id === textractBill.utility_company_id
    );
  }
  return chosenUam || uams.find(uam => isActive(uam)) || uams[0];
}