import {Button, Link, TextField, Typography} from "@material-ui/core"
import {useState, useEffect, useContext} from "react";
import TextractContext from "../../contexts/TextractContext";
import axiosAuth from "../../utils/axiosWithAuth";
import Loader from "react-loader-spinner";
import SnackbarLoader from "./snackbar/SnackbarLoader"
import {Link as RouterLink} from "react-router-dom"
import InvoyageStatus from "./bill/InvoyageStatus";
import TextractIndexTable from "./TextractIndexTable"
export default function Index() {
  const [loading, setLoading] = useState(false)
  const {textractBills, setTextractBills, selectedTextractBill, setSelectedTextractBill, setSelectedTextractBillId, setSnackbar} = useContext(TextractContext)

  const handleImportS3Directory = e => {
    const dirName = prompt("Please provide the s3 directory name")

    axiosAuth().post("/admin/textract_bills/s3dir", {dirName})
      .then(r => {
        console.log(r)
        setSnackbar({message: `Started bulk processing ${r.data.fileCount} files from ${dirName}...`, severity: "success"})
      }).catch(err => console.log(err))
  }

  const onFileLoad = e => {
    const {files} = e.target;
    console.log(files)
    if (e.target.files[0]) {
      setLoading(true)
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('fileData[]', files[i]);
      }

    console.log(...formData)
       
      setSnackbar({message: "Extracting Data...", severity: "info",  loader: <SnackbarLoader /> })
      axiosAuth().post("admin/textract_bills/upload", formData, {headers: {"Content-Type": "multipart/form-data"}})
      .then(r => {
        setSnackbar({message: "Extraction Complete!", severity: "success"})
        setLoading(false)
        console.log(r)
        setTextractBills([...textractBills, ...r.data.result])
        e.target.value = ""; // clears file input
      }).catch(err => {
        setLoading(false)
        setSnackbar({message: "Extraction Failed.", severity: "error"})
        console.log(err)
        e.target.value = ""; // clears file input
        
      })
    }
  }

  const columns = [
    {
        width: 100,
        field: "s3_key",
        headerName: "File",
        disableClickEventBubbling: true,
        renderCell: (params) => {
          const name = params.getValue('s3_key')
          const tb_id = params.getValue("id")
          const onClick = () => {
            const api = params.api;
            const fields = api
              .getAllColumns()
              .map((c) => c.field)
              .filter((c) => c !== "__check__" && !!c);
            const thisRow = {};
            setSelectedTextractBillId(tb_id) 
            console.log("you clicked ", tb_id)
            fields.forEach((f) => {
              thisRow[f] = params.getValue(f);
            });
            return thisRow.id
          };
          return <Link style={{cursor: "pointer"}} onClick={onClick}><RouterLink to={`/invoyage/${tb_id}`} >{name}</RouterLink></Link>;
        }
    },
    { field: 'id', headerName: "ID", width: 80 },
    { field: 'status', headerName: "Status", width: 180,
    renderCell: (params) => {

      const status = params.getValue("status")

      return <InvoyageStatus table={true} status={status} />;
    }},
    { field: 'utility_account_id', headerName: "Utility Account", width: 200},
    { field: 'utility_company_id', headerName: "Utility Company", width: 200},
    { field: 'invoice_date', headerName: 'Invoice Date', width: 200 ,renderCell: params => new Date(params.value).toLocaleString().split(",")[0]},
    { field: 'acct_num', headerName: 'Acct Num', width: 200 },
    { field: 'utility_company_name', headerName: 'Utility', width: 200 },
    { field: 'created_at', renderCell: params => new Date(params.value).toLocaleString(), headerName: 'Created At', width: 200 },
  ];

  return (
    <div>            
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', margin: 10}}>
        <Typography variant="p">Upload Files:&nbsp;</Typography>
        <TextField
          fillWidth
          inputProps={{
            multiple: true
          }}
          style={{display: 'block'}}
          name='fileData[]'
          type='file' 
          onChange={onFileLoad} />
        <Loader
          style={{opacity: loading ? 1 : 0, marginLeft: "8px"}}
          type="Grid"
          height={40}
          color = 'orange'
          width={40} /> 
        <Button onClick={handleImportS3Directory}>Import S3 Directory</Button>
      </div>

      <TextractIndexTable
        rows={textractBills}
        setTextractBills={setTextractBills}
        setSelectedTextractBillId={setSelectedTextractBillId}
      />
      
      {/* <DataGrid 
        getRowId={(row) => row.id}
        autoHeight 
        initialState={{
          sorting: {
            sortModel: [{ field: 'id', sort: 'desc' }],
          }
        }}
        rows={textractBills} 
        columns={columns} 
        pageSize={10} /> */}

    </div>
  )
}