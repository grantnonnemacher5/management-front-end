import {Typography, Link, Box} from '@material-ui/core'

function railsSlaHref() {
    const base = (process.env.REACT_APP_EP_BASE_URL || "").replace(/\/$/, "");
    return base ? `${base}/license_agreements/terms` : "/license_agreements/terms";
}

export default function Copyright() {
    
    return (
        <Box pt={8} style={{paddingBottom: 20, background: '#f0f2f5'}}>
            <Typography variant="body2" align="center" style={{color: '#666'}}>
                {'©2009-'}
                {new Date().getFullYear()}
                {' '}
                <Link rel="noopener noreferrer" target="_blank" href="https://energyprint.com/" style={{color: 'inherit'}}>
                EnergyPrint
                </Link>
                <sup>®</sup>
                {', Inc. All rights reserved. '}
                <Link href={railsSlaHref()} color="inherit" style={{color: '#ec8620', textDecoration: 'none'}}>
                    SLA
                </Link>
                {' | '}
                <Link href="mailto:support@energyprint.com" color="inherit" style={{color: '#ec8620', textDecoration: 'none'}}>
                    Feedback
                </Link>
            </Typography>
        </Box>
    );
  }