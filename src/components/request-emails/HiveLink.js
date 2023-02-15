import React from "react";
import hiveLogo from "../../images/hive.png"
import { Link } from "@material-ui/core";

export default function HiveLink({hive_action_id, hive_action_simple_id}) {

    
    return (
        <Link href={`https://Linkpp.hive.com/workspace/rBJLFzyBuurbhkXpj?actionId=${hive_action_id}`}>
            <span>{hive_action_simple_id}</span>
            <img src={hiveLogo}></img>
        </Link>
    )    
}