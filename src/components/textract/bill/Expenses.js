import {Typography, Button, Link, Table, TableRow, TableBody, TableContainer, TableHead, TableCell, Paper} from "@material-ui/core"

export default function Queries({bill}) {
  console.log(bill.expenses)
  return (
    !!bill.expenses 
      && <div>
        {bill.expenses.tables && 
          <>
          <Typography variant="h4">Line Items</Typography>
          {bill.expenses.tables.sort((a,b) => a.ord - b.ord).map((t, idx) => {
            return  <TableContainer style={{marginTop: 10}} component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="Tables Data">
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={5}>Table {idx + 1}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {t.map((row) => (
                    <TableRow
                      key={""}
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      {row.map(cell => <TableCell align="left">{cell.value}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          })}
          </>
        }


          <Paper style={{padding: 20, marginTop: 20}}>
            <Typography variant="h4">Summary Data</Typography>
            {bill.expenses.summaries.sort((a,b) => a.value && !b.value ? -1 : 1).map(f => {
              return <div className="forms-card" key={f.id}>
                <Typography variant="p">{f.label} {f.type}: </Typography>
                <Typography variant="b"><strong>{f.value}</strong></Typography><br/>
              </div>
            })}
          </Paper>


      </div>
  )

}