import {Box, Typography} from "@material-ui/core"

const COLOR_MAP = {
  PROCESSED_AUTO: "#1ab394",
  PROCESSED_MANUAL: "#1ab394",
  PROCESSED_FORCE: "#f8ac59",
  ERROR: "red"
}

export default ({table, status}) => {
  return (
    <Box 
      sx={{
        margin: table ? 0 : "0 15px",
        backgroundColor: COLOR_MAP[status] || '#999',
        borderRadius: 15, // rounded corners
        border: "2px solid gray",
        padding: 1,
        width: 'fit-content'
      }}
    >
      <Typography variant="body1" color="white">
        {["GPT_PARSED", "METADATA_APPLIED"].includes(status)
          ? "UNPROCESSED"
          : status}
      </Typography>
    </Box>
  );
}