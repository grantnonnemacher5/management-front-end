// Help copy aligned with Rails dashboard/show.html.erb + en.yml dashboard.rank_informational.

export const RANK_HELP =
  "The Database rank demonstrates how this portfolio ranks in comparison to all other " +
  "portfolios in the EnergyPrint database based on the data through the dashboard cutoff date. " +
  "It is a percentage rank - and portfolios are assigned a rank of 0.1 - 10.0 based on aggregated " +
  "performance. A rank of 5.0 means the performance is at the median, with 50% of the portfolios " +
  "performing better and 50% worse. The Rank is calculated on the energy consumption performance " +
  "for previous and current 12-month running time periods. The Improvement Rank is calculated on " +
  "the percentage change between the periods. Database Ranks are only calculated on properties " +
  "with 24 months of consumption data.";

export const USAGE_DIALS_HELP =
  "The Dashboard dials below demonstrate the difference between units (cost, consumption and carbon) " +
  "for all properties that have met minimum calculation standards (current 12 months contains those " +
  "properties with at least 12 months of data, previous 12 months contains those properties with at " +
  "least 24 months of data). These dials only represent eligible properties.";

export const ALERTS_ELIGIBILITY_HELP =
  "Eligibility shows how many properties have complete billing history and are included in dashboard metrics. " +
  "Alerts shows unresolved Data Gap and Insight items for this portfolio so teams can investigate data gaps or unusual trends.";
