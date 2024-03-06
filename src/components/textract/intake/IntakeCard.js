import { Paper, Typography, Button, TextField, Link, Fade } from "@material-ui/core";
import { useContext, useState, useEffect } from "react";
import IntakeContext from "../../../contexts/IntakeContext";


export default function IntakeCard({account, setAccount, removeAccount, selectNextRow}) {
  const [visible, setVisible] = useState(true);
  const [cardData, setCardData] = useState(account);
  useEffect(() => {

    setVisible(false);

    const timeoutId = setTimeout(() => {
      setCardData(account); // Update data after fade out
      setVisible(true); // Start fade in with new data
    }, 200); // Match this timeout to your fade duration

    return () => clearTimeout(timeoutId);
  }, [account]);
  return (
    <Paper style={{width: '98.5%', height: 400, margin: '10px auto', padding: 15 }} elevation={5}>
      <Fade in={visible} timeout={200}>
        {!!cardData
        ? <div className={`intake-card-container`} key={cardData.id}>

            <div className="intake-card-title-bar">
              <div style={{textAlign: "left"}}>
                  <Typography variant='h3' style={{marginTop: 0}}>
                    {cardData.Utility} Acct #{cardData.acct_num}
                  </Typography>
                  <Typography variant='h4' style={{marginTop: 20}}><Link href={cardData.online_access_url}>{cardData.online_access_url || ""}</Link></Typography>
                  <Typography variant='h4' style={{marginTop: 20}}>Username: {cardData.online_access_username}</Typography>
                  {cardData.online_access_password && <Typography variant='h4' style={{marginTop: 20}}>Password: {cardData.online_access_password}</Typography>}
                  {cardData.locating_instructions && <Typography variant='h4' style={{marginTop: 20}}>Locating Instructions: {cardData.locating_instructions}</Typography>}
                  {cardData.instructions_for_2fa && <Typography variant='h4' style={{marginTop: 20}}>2-Factor Notes: {cardData.instructions_for_2fa}</Typography>}
              </div>
            
              <div style={{marginTop: -7}}>
                  <div style={{display:'flex', justifyContent: 'flex-end', alignItems: 'flex-start'}}>
                      <div style={{display: 'flex', flexDirection: 'row'}}>    
                        <Button>Corner Button One</Button>   
                      </div>
                      <div style={{display: 'flex', flexDirection: 'row'}}>
                        <Button>Corner Button Two</Button>   
                      </div>


                      <Button onClick={_ => setAccount(null)}>Close X</Button>
                  </div>
              </div>
            </div>
            <div className="intake-card-controls">
              <Button variant='outlined' onClick={_ => {selectNextRow() || setAccount(null); removeAccount(account) }}>Mark as Checked</Button>
      
                <Button variant='outlined' onClick={_ => console.log(account, true)}>Upload Bill</Button>
                <TextField
                    id="date"
                    label="Follow Up On"
                    type="date"
                    value={cardData.follow_up_date ? `${cardData.follow_up_date}`.split("T")[0] : ""}
                    defaultValue={cardData.follow_up_date ? cardData.follow_up_date.split("T")[0] : ""}
                    onChange={e => console.log(account, e.target.value)}
                    InputLabelProps={{
                        shrink: true,
                    }}
                    />
                {!!cardData.follow_up_date && <span style={{marginTop: 15, cursor: 'pointer'}} title="Remove Follow-up date" onClick={_ => console.log(account)}>❌</span>}
            </div>
            <div className="intake-card-bottom-row">
              <div>
                Bottom Left Corner
              </div>
              <div>
              Bottom Right Corner

              </div>
            </div>
          </div>
        : <Typography variant='h1' style={{paddingTop: 140}}>Select an account</Typography>}
      </Fade>
    </Paper>
  )
}