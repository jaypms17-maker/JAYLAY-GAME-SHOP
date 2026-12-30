import { SHOP } from '@/lib/shop'

export function HowToBuy() {
  return (
    <>
      <section className="panel" aria-labelledby="how-to-buy">
        <h2 id="how-to-buy">ວິທີຊື້</h2>
        <p className="muted">
          1. ເລືອກສິນຄ້າ · 2. ສະແກນ BCEL QR ແລະປ້ອນຍອດຕາມລາຄາ · 3. ສົ່ງຫຼັກຖານໃຫ້ຮ້ານ · 4. ລໍຖ້າ Admin
          ກວດຢືນຢັນກ່ອນຮັບບັນຊີ.
        </p>
        <div className="contacts">
          <a href={`https://wa.me/${SHOP.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            WhatsApp ຕິດຕໍ່ຮ້ານ
          </a>
          <a href={SHOP.facebookUrl} target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
        </div>
      </section>
      <section className="panel" aria-labelledby="important-note">
        <h3 id="important-note">ໝາຍເຫດສຳຄັນ</h3>
        <p className="note">
          ການຈ່າຍເງິນໃນເວັບນີ້ເປັນ QR ຄົງທີ່ ແລະກວດຢືນຢັນດ້ວຍມື. ຢ່າສົ່ງ PIN ຫຼື OTP. ກ່ອນນຳ QR
          ບັນຊີສ່ວນຕົວໄປຮັບເງິນການຄ້າ ກະລຸນາຢືນຢັນກັບ BCEL ກ່ອນ.
        </p>
      </section>
    </>
  )
}
