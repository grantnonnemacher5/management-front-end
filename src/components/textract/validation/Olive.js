import {useState, useEffect} from 'react'
import axiosAuth from '../../../utils/axiosWithAuth'
import { useUser } from '../../../contexts/UserContext'

export default function Olive() {
  const [validations, setValidations] = useState([])
  const [page, setPage] = useState(1)
  const {user} = useUser();

  useEffect(_ => {
    axiosAuth().get(`/${user.admin ? 'admin/textract_bills' : 'documents'}/ai_validations?page=${page}`)
      .then(r => {
        console.log(r.data)
        setValidations(r.data.validations)
      }).catch(err => {
        console.log(err)
      })
  }, [user.admin])

  return (
    <h1>Hi from Olive :]</h1>
  )
}