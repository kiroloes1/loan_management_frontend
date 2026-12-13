import Swal from 'sweetalert2'

export function showAlert({ title, icon,text, timer=3000 }) {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: icon,
    title: title,
    text:text || "",
    showConfirmButton: false,
    timer: timer,
    timerProgressBar: true
  })
}
