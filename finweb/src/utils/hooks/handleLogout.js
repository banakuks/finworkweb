import 'sweetalert2/dist/sweetalert2.min.css';
import Swal from 'sweetalert2';

export const handleLogout = async (formatMessage) => {
  const result = await Swal.fire({
    title: formatMessage({
      id: 'logoutConfirm',
      defaultMessage: 'Jeni i sigurt që doni të dilni?',
    }),
    text: formatMessage({
      id: 'logoutText',
      defaultMessage:
        'Për të vazhduar, ju lutem konfirmoni daljen nga llogaria juaj.',
    }),
    icon: 'question',
    iconColor: '#000',
    showCancelButton: true,
    confirmButtonText: formatMessage({
      id: 'yes',
      defaultMessage: 'Po, dil',
    }),
    cancelButtonText: formatMessage({
      id: 'cancel',
      defaultMessage: 'Anulo',
    }),
    background: '#fff',
    color: '#000',
    confirmButtonColor: '#000',
    cancelButtonColor: '#fff',
    allowOutsideClick: false,
    buttonsStyling: false,
    customClass: {
      popup: 'rounded-xl shadow-lg p-6 bg-white w-full max-w-md',
      title: 'text-2xl font-bold text-gray-900',
      htmlContainer: 'text-sm text-gray-500 mt-1',
      actions: 'flex flex-col w-full space-y-2',
      confirmButton:
        'w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition duration-200',
      cancelButton:
        'w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-200',
    },
    showClass: {
      popup: 'animate__animated animate__fadeInDown animate__faster',
    },
    hideClass: {
      popup: 'animate__animated animate__fadeOutUp animate__faster',
    },
  });

  return result.isConfirmed;
};
