import React, {useState} from "react";
import {Card, CardHeader, CardContent, CardActions, Button, Typography} from "@material-ui/core";

export default function PropertiesList() {

    const PROPERTY_EXAMPLE = [{
        name: "Bitcoin HQ",
        created_at: new Date().toLocaleString().replace(",", " at"),
        status: "Submitted, awaiting review"
    },{
        name: "Chillin Chillers",
        created_at: new Date().toLocaleString(),
        status: "Submitted, awaiting review"
    },{
        name: "Grand Forks Energy HQ",
        created_at: new Date().toLocaleString(),
        status: "Submitted, awaiting review"
    },{
        name: "Nakatomi Plaza",
        created_at: new Date().toLocaleString(),
        status: "User action required"
    }]

    const [properties, setProperties] = useState(PROPERTY_EXAMPLE)
    return(
        <>
        <h1 style={{marginBottom: 0}}>My Properties</h1>
        <div className="card-container">
            {properties.map(p => 
                    <Card style={{maxWidth: "400px"}}  variant="outlined" className="property-card">
                        <CardContent>
                        <h4>{p.name}</h4>
                        <Typography>Submitted {p.created_at}</Typography>
                        <Typography>Status: {p.status}</Typography>
                        </CardContent>
                        <CardActions>
                            <Button variant={p.status === "User action required" ? 'contained' : "text"} size="small">
                                Update 
                                { p.status === "User action required" && <span style={{ marginLeft: "3px"}}>!</span> } 
                                </Button>
                        </CardActions>
                    </Card>
            )}
        </div>
        </>
    )
}