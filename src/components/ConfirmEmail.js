import {Alert, Typography} from "@material-ui/core"

export default function ConfirmEmail() {
    const alertStyles={
        width: 600,
        margin: '0 auto',
        marginTop: '4%'
    }

    return(
        <div className="confirm-email-cta">

            <Alert style={alertStyles} severity='success'>Account(s) Created!</Alert>
            <Typography variant='h6' style={{marginTop: 30, marginBottom: 10}}>
                Thank you. Please confirm your email to begin onboarding properties. Check your email for instructions.
            </Typography>
            <Typography variant='h9' style={{marginTop: 30, marginBottom: 10}}>
                You may close this window.
            </Typography>
            
        </div>
    )
}