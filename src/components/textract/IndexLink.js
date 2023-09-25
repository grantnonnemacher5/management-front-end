import { Link } from "@material-ui/core"

export default ({bill, resourceText, resourceName, resourceId}) => {
  return (
    resourceId
      ? <Link target="_blank" href={`${process.env.REACT_APP_EP_BASE_URL}/admin/${resourceName}/${resourceId}/edit`}>{resourceText}</Link>
      : <span>{resourceText}</span>
  )
}