import { useState, useEffect, useContext } from "react"
import TextractContext from "../../../contexts/TextractContext"
import { Link, Typography, Divider } from "@material-ui/core"
export default (props) => {
  const {selectedTextractBill} = useContext(TextractContext)
  const [groupedTemplates, setGroupedTemplates] = useState({})

  const sortTemplateTypes = (a, b) => {
    const order = ["Invoices", "Histories", "Other"];
    return order.indexOf(a) - order.indexOf(b);
  };

  useEffect(_ => {
    setGroupedTemplates(selectedTextractBill.templates.reduce((obj, template) => {
      if (!obj[template.type]) obj[template.type] = []
      obj[template.type].push(template)
      return obj
    },{}))
  },[selectedTextractBill])
  return (
    <div className="template-container" style={{}}>
      {
        JSON.stringify(groupedTemplates) != '{}' && 
        <>
          <Divider style={{margin: 20, marginTop: 30}}/>
          <Typography variant='h5'>Templates</Typography>
          {Object.entries(groupedTemplates).sort(sortTemplateTypes).map(([type, templates]) => 
            <>

            <Typography variant='h6'>{type.replace(/s$/, "").replace(/ie$/, "y")}</Typography>
              {templates.map(template => 
                <>
                  <Link target="_blank" href={template.link}>
                    {template.name}
                  </Link>
                  <br/>
                </>
              )}
            </>
          )}
        </>
      }

    </div>
    

  )
}