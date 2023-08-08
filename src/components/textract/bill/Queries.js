import {Typography, Button, Link} from "@material-ui/core"

export default function Queries({bill}) {
  console.log(bill.queries.length)
  return (
    !!bill.queries.length
      && <div>
        <Typography variant="h4">Queries</Typography>
        {bill.queries.sort((a,b) => a.response && !b.response ? -1 : 1).map(q => {
          return <div className="query-card" key={q.id}>
            <Typography variant="p">Field Name: {q.name}</Typography><br/>
            <Typography variant="b"><strong>{q.query}</strong></Typography><br/>
            <Typography variant="p">{q.response ? <strong>A: {q.response}</strong> : "NO RESPONSE PROVIDED"}</Typography>
          </div>
        })}

      </div>
  )

}