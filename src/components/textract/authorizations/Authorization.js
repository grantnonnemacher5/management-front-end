import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosAuth from '../../../utils/axiosWithAuth';
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  CircularProgress,
  Chip,
  Paper,
  Alert,
  Button,
} from '@material-ui/core';
import ArrowBackIcon from '@material-ui/icons/ArrowBack';
import UserContext from '../../../contexts/UserContext';
import AuthorizationCreateAccountForm from "./AuthorizationCreateAccountForm"
import TextractContext from '../../../contexts/TextractContext';

export default function Authorization() {
  const {user} = useContext(UserContext)
  const {utilityCompanies} = useContext(TextractContext)
  const { id } = useParams(); // Get the authorization ID from the URL
  const [authorization, setAuthorization] = useState(null);
  const [error, setError] = useState(null);

  // Fetch authorization data when the component mounts or ID changes
  const fetchAuthorization = async () => {
    try {
      const response = await axiosAuth().get(`/authorizations/${id}`);
      setAuthorization(response.data);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError('Authorization not found');
      } else {
        setError('Failed to load authorization');
      }
    } 
  };

  useEffect(() => {

    fetchAuthorization();
  }, [id]);

  // Handle status change for an account
  const handleStatusChange = (accountId, newStatus) => {
    // Optimistically update the UI
    setAuthorization((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === accountId ? { ...acc, status: newStatus } : acc
      ),
    }));

    // Send PUT request as specified (noting potential discrepancy)
    axiosAuth()
      .put(`/authorizations/${id}/update_account_status`, { utility_account_id: accountId, status: newStatus })
      .then(() => {
        console.log('Status updated successfully');
      })
      .catch((err) => {
        console.error('Failed to update status:', err);
        // In production, consider reverting the UI or showing an error
      });
  };

  useEffect(_ => console.log('authorization', authorization), [authorization])

  // Render the component
  return (
    <div style={{ padding: '20px' }}>
      {/* Header with Back Button and Title */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <Button
          component={Link}
          to="/authorizations"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
        >
          Back
        </Button>
        <Typography variant="h5" style={{ marginLeft: '20px' }}>
          Authorization Details
        </Typography>
      </div>

      {false ? (
        <CircularProgress />
      ) : error ? (
        <Typography color="error" variant="h6">
          {error}
        </Typography>
      ) : authorization ? (
        <>
          {/* Authorization Details */}
          <Card elevation={3} style={{ marginBottom: '20px' }}>
            <CardContent>
              {/* Title removed from here as it's now in the header */}
              <Typography variant="body1">
                <strong>ID:</strong> {authorization.id}
              </Typography>
              <Typography variant="body1">
                <strong>Online Access URL:</strong>{' '}
                <a
                  href={authorization.online_access_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {authorization.online_access_url}
                </a>
              </Typography>
              <Typography variant="body1">
                <strong>Username:</strong> {authorization.online_access_username}
              </Typography>
              <Typography variant="body1">
                <strong>Status:</strong>{' '}
                <Chip
                  label={authorization.status}
                  size="small"
                  color={authorization.status === 'Active' ? 'primary' : 'default'}
                />
              </Typography>
              {authorization.errors && (
                <Typography variant="body1">
                  <strong>Errors:</strong>
                  <Alert severity="error">{authorization.errors}</Alert>
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Accounts Table */}
          <Typography variant="h6" gutterBottom>
            Accounts
          </Typography>
          {user.admin && <AuthorizationCreateAccountForm utilityCompanies={utilityCompanies} fetchAuthorization={fetchAuthorization} authorization={authorization} />}
          {authorization.accounts.length === 0 ? (
            <Typography variant="body1">
              No accounts found for this authorization.
            </Typography>
          ) : (
            <TableContainer component={Paper} elevation={2}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Account Number</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Utility Company</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Status</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {authorization.accounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.acct_num}</TableCell>
                      <TableCell>{account.utility_company.name}</TableCell>
                      <TableCell>
                        <Select
                          value={account.status}
                          onChange={(e) => handleStatusChange(account.id, e.target.value)}
                          variant="outlined"
                          size="small"
                          style={{ minWidth: '120px' }}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      ) : null}
    </div>
  );
}