import { Outlet } from "react-router-dom"
import Sidebar from "../pages/sideBar"
import BackupButton from "../pages/backup/backup"
import { jwtDecode } from "jwt-decode";


export default function SuperAdminLayout() {

          const token=localStorage.getItem("token")
          const decoded = jwtDecode(token);
          console.log(decoded.Permissions)
  return (
<>


    <div dir="rtl" className="dashboard flex">

      <div className="min-h-screen bg-dark "> <Sidebar permissions={decoded.Permissions}/></div>

      <div className="content flex-1">
        <Outlet />
      </div>


    </div>
    <BackupButton/>


    

</>


  )
}
