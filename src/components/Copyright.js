import {Typography, Link, Box} from '@material-ui/core'


export default function Copyright() {
    return (
        <Box mt={8}>
            <Typography variant="body2" color="textSecondary" align="center">
                {'Copyright © '}
                <Link rel="noopener noreferrer" target="_blank" color="inherit" href="https://energyprint.com/">
                Energyprint
                </Link>{' '}
                {new Date().getFullYear()}
                {'.'}
            </Typography>
        </Box>
    );
  }