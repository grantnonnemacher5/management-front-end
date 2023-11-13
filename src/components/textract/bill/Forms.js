import {Typography, Button, Link} from "@material-ui/core"

export default function Forms({bill}) {
  console.log(bill.forms)
  return (
    !!bill.forms.length
      && <div>
        <Typography variant="h4">Forms</Typography>
        {bill.forms.sort((a,b) => a.value && !b.value ? -1 : 1).map(f => {
          return <div className="forms-card" key={f.id}>
            <Typography variant="p">{f.key_name}: </Typography>
            <Typography variant="b"><strong>{f.value}</strong></Typography><br/>
          </div>
        })}

      </div>
  )

}