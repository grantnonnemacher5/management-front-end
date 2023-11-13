import {Typography, Button, Link, Table, TableRow, TableBody, TableContainer, TableHead, TableCell, Paper} from "@material-ui/core"

export default function Tables({bill}) {
  console.log(bill.tables)
  return (
    !!bill.tables && !!bill.tables.length
      && <div>
        <Typography variant="h4">Tables</Typography>
        {bill.tables.sort((a,b) => a.ord - b.ord).map((t, idx) => {
          return  <TableContainer style={{marginTop: 10}} component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="Tables Data">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={5}>{t.title} - Page {t.page}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {t.rows.map((row) => (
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