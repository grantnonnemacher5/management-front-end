import React from 'react';
import LocalShipping from '@material-ui/icons/LocalShipping';
import InvoyageTooltip from './bill/InvoyageTooltip';

function BulkDeliveryIcon() {
  return (
    <InvoyageTooltip title="Bulk Delivery" placement="top">
      <LocalShipping style={{ fontSize: 30, cursor: 'pointer' }} />
    </InvoyageTooltip>
  );
}

export default BulkDeliveryIcon;