export default ({role}) => {
  return (
    <TableHead>
      <TableRow>
        <TableCell colSpan={10}>Usages</TableCell>
      </TableRow>
      <TableRow>
        <TableCell sx={{ width: '100px' }}>Start Date</TableCell>
        <TableCell sx={{ width: '100px' }}>End Date</TableCell>
        <TableCell sx={{ width: '200px' }}>Description</TableCell>
        <TableCell sx={{ width: '100px' }}>Usage Type</TableCell>
        <TableCell align="center" sx={{ width: '100px' }}>Amount</TableCell>
        <TableCell align="center" sx={{ width: '100px' }}>Meter Number</TableCell>
        <TableCell align="center" sx={{ width: '40px' }}>Est?</TableCell>
        { role == "usages" && <TableCell align="center" sx={{ width: '100px' }}>UAM</TableCell>}
        <TableCell align="center" sx={{ width: '100px' }}>Applicable?</TableCell>
      </TableRow>
    </TableHead>
  )
}