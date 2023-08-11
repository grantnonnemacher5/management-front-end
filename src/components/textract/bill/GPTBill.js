import {Typography, Button, Link, Table, TableRow, TableBody, TableContainer, TableHead, TableCell, Paper} from "@material-ui/core"

export default function GPTBill({bill}) {
  console.log(bill.gpt_data)
  // TODO: Add GPT data to bill returned from API
  // TODO: Refactor below to use GPT data
  return (
    !!bill.tables && !!bill.tables.length
      && <div>
        <Typography variant="h4">Bill Data</Typography>
        {bill.tables.sort((a,b) => a.ord - b.ord).map((t, idx) => {
          return  <TableContainer style={{marginTop: 10}} component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="Tables Data">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={5}>Charges</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {t.map((row) => (
                  <TableRow
                    key={""}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    {row.map(cell => <TableCell align="left">{cell.content}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        })}

        {bill.tables.sort((a,b) => a.ord - b.ord).map((t, idx) => {
          return  <TableContainer style={{marginTop: 10}} component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="Tables Data">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={5}>Usages</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {t.map((row) => (
                  <TableRow
                    key={""}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    {row.map(cell => <TableCell align="left">{cell.content}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        })}

      </div>
  )

}