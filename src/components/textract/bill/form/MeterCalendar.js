import CalendarHeatmap from 'react-calendar-heatmap';
import ReactTooltip  from 'react-tooltip'
import {useState, useEffect, useContext} from 'react'
import { Select, MenuItem } from '@material-ui/core';
import GPTBillContext from '../../../../contexts/GPTBillContext';
import ArrowBackIosIcon from '@material-ui/icons/ArrowBackIos';
import ArrowForwardIosIcon from '@material-ui/icons/ArrowForwardIos';
import TextractContext from '../../../../contexts/TextractContext';

const { getDaysArray } = require("../../../helpers/date-helpers")

export default function MeterCalendar({uam}) {
  const [year, setYear] = useState(2024)
  const {gptBill, setGptBill, uams} = useContext(GPTBillContext)
  const {dateRange} = useContext(TextractContext)
  const [gptCalendarData, setGptCalendarData] = useState([])
  const [dates, setDates] = useState({
    startDate: new Date(`${year}-01-01`),
    endDate: new Date(`${year}-12-31`)
  })

  // useEffect(_ => setDates({
  //   startDate: new Date(`${year}-01-01`),
  //   endDate: new Date(`${year}-12-31`)
  // }),  [year])

  const buildGptCalendarData = (gptBill, uam) => {
    const lineItems = [...gptBill.charges, ...gptBill.usages].filter(li => li.utility_account_meter_id == uam.id)
    console.log("lineItems", lineItems)
    if (!lineItems.length) return []
    
    const start = [...lineItems].filter(li => li.start_date).map(li => li.start_date).sort()[0]
    const end = [...lineItems].filter(li => li.end_date).map(li => li.end_date).sort().pop()
    console.log("start and end", start, end)
    if (!start || !end) return []
    const days = getDaysArray(new Date(start), new Date(end))
    console.log('days', days)
    return days.map(d => ({
      id: "Current Bill",
      start_date: start.slice(0,10),
      end_date: end.slice(0,10),
      date: d.toISOString(),
      class: `current-bill-calendar-data`,
      link: ``,
    }))
  }

  useEffect(_ => {
    console.log('gptBill in Calendar', gptBill)
    if (gptBill) {
      console.log("gptcalendardata", buildGptCalendarData(gptBill, uam))
      setGptCalendarData(
        buildGptCalendarData(gptBill, uam)
      )
    }
  }, [gptBill, uams])

  function buildCalendarData(uamData, gptBillData) {
    // needs to add overlaps
    const eventsByDate = {};
    const noDataEvents = uamData.filter(datum => datum.class == "no-data")
    const events = [...gptBillData, ...uamData.filter(datum => datum.class != "no-data") ]
    events.forEach(event => {
        const dateKey = event.date.slice(0,10)
        if (!eventsByDate[dateKey]) {
            eventsByDate[dateKey] = [];
        }
        eventsByDate[dateKey].push(event);
    });
    Object.keys(eventsByDate).forEach(date => {
      if (eventsByDate[date].length > 1) {
          const hasCurrentBill = eventsByDate[date].some(e => e.class === 'current-bill-calendar-data');
          const hasSavedData = eventsByDate[date].some(e => e.class.startsWith('saved-data'));
  
          if (hasCurrentBill && hasSavedData) {
              eventsByDate[date] = eventsByDate[date].map(event => ({
                  ...event,
                  class: 'overlap-calendar-data',
                  overlap: true
              }));
          }
      }
    });
    console.log("eventsByDate", eventsByDate)
    const updatedEvents = Object.values(eventsByDate).flat();
    return [...noDataEvents, ...updatedEvents]
  }

  return(
    <div style={{ width: "96%", padding: "0px 20px 10px 10px", fill:'white', overflow: 'visible' }}>
      <CalendarHeatmap
        style={{overflow: 'visible' }}
        startDate={dateRange.start_date || dates.startDate}
        endDate={dateRange.end_date || dates.endDate}
        gutterSize={0}
        values={buildCalendarData(uam.calendar_data, gptCalendarData)}
        tooltipDataAttrs={value => {
          return {
            'data-tip': value.overlap 
              ? `Overlapping data! ${value.date.slice(0,10)}`
              : value.id == "No Data"
              ? `${value.id} - ${value.date.slice(0,10)}`
              : value.id
                ? `${value.id}: ${value.start_date ? value.start_date.slice(0,10): ''} - ${value.end_date ? value.end_date.slice(0,10) : ''}` 
                : `${value.date}`,
          };
        }}
        onClick={value => value.link && window.open(value.link)}
        classForValue={(value) => {
          if (!value) {
            return 'color-empty';
          }
          return value.class;
        }}
      />
      <ReactTooltip />
      
    </div>
  )
}