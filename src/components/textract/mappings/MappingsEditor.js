import React, { useContext, useState, useMemo } from "react";
import {
  Typography,
  Table,
  TableRow,
  TableBody,
  TableContainer,
  TableHead,
  TableCell,
  Paper,
  TableSortLabel,
} from "@material-ui/core";
import ApplicableCheckbox from "./form/ApplicableCheckbox";
import MappingTypeSelect from "./form/MappingTypeSelect";
import axiosAuth from "../../../utils/axiosWithAuth";
import UserContext from "../../../contexts/UserContext";
import {
  HIGHLIGHTED_ROW_STYLES,
  DARK_HIGHLIGHTED_ROW_STYLES,
} from "../../helpers/constants";

export default function MappingsEditor({ mappings, setMappings }) {
  const { activeTheme } = useContext(UserContext);

  const [chargeSortBy, setChargeSortBy] = useState("created_at");
  const [chargeSortDirection, setChargeSortDirection] = useState("desc");

  const [usageSortBy, setUsageSortBy] = useState("created_at");
  const [usageSortDirection, setUsageSortDirection] = useState("desc");

  const handleChargeSort = (columnKey) => {
    if (chargeSortBy === columnKey) {
      setChargeSortDirection(chargeSortDirection === "asc" ? "desc" : "asc");
    } else {
      setChargeSortBy(columnKey);
      setChargeSortDirection("asc");
    }
  };

  const handleUsageSort = (columnKey) => {
    if (usageSortBy === columnKey) {
      setUsageSortDirection(usageSortDirection === "asc" ? "desc" : "asc");
    } else {
      setUsageSortBy(columnKey);
      setUsageSortDirection("asc");
    }
  };

  const sortData = (data, sortBy, direction) => {
    return [...data].sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (sortBy === "created_at") {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (aVal < bVal) return direction === "asc" ? -1 : 1;
      if (aVal > bVal) return direction === "asc" ? 1 : -1;
      return 0;
    });
  };

  const sortedChargeMappings = useMemo(
    () => sortData(mappings.chargeMappings, chargeSortBy, chargeSortDirection),
    [mappings.chargeMappings, chargeSortBy, chargeSortDirection]
  );

  const sortedUsageMappings = useMemo(
    () => sortData(mappings.usageMappings, usageSortBy, usageSortDirection),
    [mappings.usageMappings, usageSortBy, usageSortDirection]
  );

  const saveUpdate = (mapping, params, role) => {
    axiosAuth()
      .put(`/admin/textract_bills/mappings/${role}/${mapping.id}`, params)
      .then(console.log)
      .catch((e) => console.log(e));
  };

  return (
    <div className="mappings-editor">
      {/* ----- Charges Table ----- */}
      <Typography variant="h4" style={{ marginTop: 20 }}>
        Charges
      </Typography>

      <TableContainer style={{ marginTop: 10 }} component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="Charges Table">
          <TableHead>
            <TableRow>
              <TableCell sortDirection={chargeSortBy === "description" ? chargeSortDirection : false}>
                <TableSortLabel
                  active={chargeSortBy === "description"}
                  direction={chargeSortDirection}
                  onClick={() => handleChargeSort("description")}
                >
                  Description
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={chargeSortBy === "type" ? chargeSortDirection : false}>
                <TableSortLabel
                  active={chargeSortBy === "type"}
                  direction={chargeSortDirection}
                  onClick={() => handleChargeSort("type")}
                >
                  Charge Type
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={chargeSortBy === "include" ? chargeSortDirection : false}>
                <TableSortLabel
                  active={chargeSortBy === "include"}
                  direction={chargeSortDirection}
                  onClick={() => handleChargeSort("include")}
                >
                  Include
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={chargeSortBy === "created_at" ? chargeSortDirection : false}>
                <TableSortLabel
                  active={chargeSortBy === "created_at"}
                  direction={chargeSortDirection}
                  onClick={() => handleChargeSort("created_at")}
                >
                  Date Created
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedChargeMappings.map((cm) => (
              <TableRow
                key={cm.id}
                sx={{
                  ...(!cm.ack
                    ? activeTheme.palette.mode === "dark"
                      ? DARK_HIGHLIGHTED_ROW_STYLES
                      : HIGHLIGHTED_ROW_STYLES
                    : {}),
                  "&:last-child td, &:last-child th": { border: 0 },
                }}
              >
                <TableCell align="left">{cm.description}</TableCell>
                <TableCell align="left">
                  <MappingTypeSelect
                    role="charge"
                    mapping={cm}
                    setMappings={setMappings}
                    saveUpdate={saveUpdate}
                  />
                </TableCell>
                <TableCell>
                  <ApplicableCheckbox
                    mapping={cm}
                    setMappings={setMappings}
                    saveUpdate={saveUpdate}
                    role="charge"
                  />
                </TableCell>
                <TableCell>{cm.created_at}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ----- Usages Table ----- */}
      <Typography variant="h4" style={{ marginTop: 20 }}>
        Usages
      </Typography>

      <TableContainer style={{ marginTop: 10 }} component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="Usages Table">
          <TableHead>
            <TableRow>
              <TableCell sortDirection={usageSortBy === "description" ? usageSortDirection : false}>
                <TableSortLabel
                  active={usageSortBy === "description"}
                  direction={usageSortDirection}
                  onClick={() => handleUsageSort("description")}
                >
                  Description
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={usageSortBy === "type" ? usageSortDirection : false}>
                <TableSortLabel
                  active={usageSortBy === "type"}
                  direction={usageSortDirection}
                  onClick={() => handleUsageSort("type")}
                >
                  Usage Type
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={usageSortBy === "include" ? usageSortDirection : false}>
                <TableSortLabel
                  active={usageSortBy === "include"}
                  direction={usageSortDirection}
                  onClick={() => handleUsageSort("include")}
                >
                  Include
                </TableSortLabel>
              </TableCell>

              <TableCell sortDirection={usageSortBy === "created_at" ? usageSortDirection : false}>
                <TableSortLabel
                  active={usageSortBy === "created_at"}
                  direction={usageSortDirection}
                  onClick={() => handleUsageSort("created_at")}
                >
                  Date Created
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedUsageMappings.map((um) => (
              <TableRow
                key={um.id}
                sx={{
                  ...(!um.ack
                    ? activeTheme.palette.mode === "dark"
                      ? DARK_HIGHLIGHTED_ROW_STYLES
                      : HIGHLIGHTED_ROW_STYLES
                    : {}),
                  "&:last-child td, &:last-child th": { border: 0 },
                }}
              >
                <TableCell align="left">{um.description}</TableCell>
                <TableCell align="left">
                  <MappingTypeSelect
                    role="usage"
                    mapping={um}
                    setMappings={setMappings}
                    saveUpdate={saveUpdate}
                  />
                </TableCell>
                <TableCell>
                  <ApplicableCheckbox
                    mapping={um}
                    setMappings={setMappings}
                    role="usage"
                    saveUpdate={saveUpdate}
                  />
                </TableCell>
                <TableCell>{um.created_at}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
