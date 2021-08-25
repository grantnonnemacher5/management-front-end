import * as React from "react";
import {
  GridToolbarContainer,
  GridToolbarExport,
} from "@material-ui/data-grid";

const disable = true;

export default function CustomToolbar() {
    return (
      <GridToolbarContainer>
        {disable ? null : <GridToolbarExport />}
      </GridToolbarContainer>
    );
  } 