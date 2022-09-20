import {Route} from 'react-router-dom'
import EnergyPrint from "../../utils/ep-components/EnergyPrint"
export default function Widgets() {
    return <div>
        <Route path='/widgets/intervalchart' component={EnergyPrint} />
    </div>
}