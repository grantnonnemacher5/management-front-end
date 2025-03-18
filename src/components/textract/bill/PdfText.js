import {Typography, Paper} from "@material-ui/core"

export default function BillDetails({ bill }) {
  return (
    <div>
      {!!bill.pdf_text && (
        <Paper style={{ marginBottom: "20px" }}>
          <Typography variant="h4" gutterBottom>
            Decoded PDF Text
          </Typography>
          <div
            style={{
              maxHeight: "300px",
              overflow: "auto",
              padding: "10px",
              backgroundColor: "#f5f5f5",
              borderRadius: "4px",
            }}
          >
            <Typography component="pre" variant="body1">
              {bill.pdf_text}
            </Typography>
          </div>
        </Paper>
      )}
    </div>
  )
}