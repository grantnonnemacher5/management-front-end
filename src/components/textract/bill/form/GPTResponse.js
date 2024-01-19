import { Alert } from "@material-ui/core";

export default ({confidence, response}) => {
  const severity = confidence && confidence > 80 ? "success" : confidence > 50 ? "info" : confidence > 30 ? "warning" : "error"
  return (
    (response || confidence)
    && <div className="gpt-response">
        <Alert severity={severity}>
          🤖: {response} Confidence: {confidence}/100 
        </Alert> 
    </div>
  )
}