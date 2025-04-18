import React, { useState, useEffect } from "react";
import axiosAuth from "../../../utils/axiosWithAuth";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  CircularProgress,
  Chip,
  Button
} from "@material-ui/core";
import {Link as RouterLink} from 'react-router-dom'

export default function AuthorizationIndex() {
  const [authorizations, setAuthorizations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    axiosAuth()
      .get("/authorizations")
      .then((r) => {
        setAuthorizations(r.data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  return (
    <div>
      <Typography variant="h6" gutterBottom>
        Authorizations
      </Typography>
      {isLoading ? (
        <CircularProgress />
      ) : authorizations.length === 0 ? (
        <Typography>No authorizations found.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell align="right">ID</TableCell>
                <TableCell>Online Access URL</TableCell>
                <TableCell>Online Access Username</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {authorizations.map((auth) => (
                <TableRow key={auth.id}>
                  <TableCell align="right">{auth.id}</TableCell>
                  <TableCell>
                    <span
                      href={auth.online_access_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {auth.online_access_url}
                    </span>
                  </TableCell>
                  <TableCell>{auth.online_access_username}</TableCell>
                  <TableCell>
                    <Chip label={auth.status} size="small" />
                  </TableCell>
                  <TableCell>
                    <RouterLink to={`/authorizations/${auth.id}`}>
                      <Button variant='outlined'>Manage</Button>
                    </RouterLink>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  );
}