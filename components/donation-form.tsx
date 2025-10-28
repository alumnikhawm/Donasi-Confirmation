"use client"
import { useState, type ChangeEvent, type FormEvent } from "react"
import { CheckCircle2, ImageIcon } from "lucide-react"

interface FormData {
  namaDonatur: string
  email: string
  nomorWhatsApp: string
  jumlahDonasi: string
  tanggalTransfer: string
  metodeTransfer: string
  buktiTransfer: File | null
  catatanTambahan: string
}

interface FormErrors {
  [key: string]: string
}

export default function DonationForm() {
  const [formData, setFormData] = useState<FormData>({
    namaDonatur: "",
    email: "",
    nomorWhatsApp: "",
    jumlahDonasi: "",
    tanggalTransfer: new Date().toISOString().split("T")[0],
    metodeTransfer: "",
    buktiTransfer: null,
    catatanTambahan: "",
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.namaDonatur.trim()) {
      newErrors.namaDonatur = "Nama donatur harus diisi"
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format email tidak valid"
    }

    if (!formData.nomorWhatsApp.trim()) {
      newErrors.nomorWhatsApp = "Nomor WhatsApp harus diisi"
    } else if (!/^08\d{8,11}$/.test(formData.nomorWhatsApp.replace(/\D/g, ""))) {
      newErrors.nomorWhatsApp = "Format nomor WhatsApp harus 08xxxxxxxxxx"
    }

    if (!formData.jumlahDonasi) {
      newErrors.jumlahDonasi = "Jumlah donasi harus diisi"
    } else if (Number.parseInt(formData.jumlahDonasi) < 10000) {
      newErrors.jumlahDonasi = "Jumlah donasi minimal Rp 10.000"
    }

    if (!formData.tanggalTransfer) {
      newErrors.tanggalTransfer = "Tanggal transfer harus diisi"
    }

    if (!formData.metodeTransfer) {
      newErrors.metodeTransfer = "Metode transfer harus dipilih"
    }

    if (!formData.buktiTransfer) {
      newErrors.buktiTransfer = "Bukti transfer harus diunggah"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          buktiTransfer: "Hanya file JPG dan PNG yang diterima",
        }))
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          buktiTransfer: "Ukuran file maksimal 5MB",
        }))
        return
      }

      setFormData((prev) => ({
        ...prev,
        buktiTransfer: file,
      }))

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)

      setErrors((prev) => ({
        ...prev,
        buktiTransfer: "",
      }))
    }
  }

  const formatCurrency = (value: string): string => {
    const numValue = value.replace(/\D/g, "")
    if (!numValue) return ""
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number.parseInt(numValue))
  }

  const handleJumlahChange = (e: ChangeEvent<HTMLInputElement>) => {
    const numValue = e.target.value.replace(/\D/g, "")
    setFormData((prev) => ({
      ...prev,
      jumlahDonasi: numValue,
    }))
    if (errors.jumlahDonasi) {
      setErrors((prev) => ({
        ...prev,
        jumlahDonasi: "",
      }))
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (validateForm()) {
      setIsSubmitted(true)
      setTimeout(() => {
        setFormData({
          namaDonatur: "",
          email: "",
          nomorWhatsApp: "",
          jumlahDonasi: "",
          tanggalTransfer: new Date().toISOString().split("T")[0],
          metodeTransfer: "",
          buktiTransfer: null,
          catatanTambahan: "",
        })
        setImagePreview(null)
        setIsSubmitted(false)
      }, 5000)
    }
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: "#155dfc" }} />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Terima Kasih!</h2>
          <p className="text-slate-600 text-lg">
            Terima kasih atas donasi dan konfirmasinya! Tim kami akan segera memverifikasi dan mengirimkan e-receipt.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-1" style={{ color: "#155dfc" }}>
            Konfirmasi Donasi
          </h1>
          <p className="text-slate-500 text-sm">MTs. KH A Wahab Muhsin - Alumni</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nama Donatur */}
          <div>
            <label htmlFor="namaDonatur" className="block text-sm font-semibold text-slate-700 mb-2">
              Nama Donatur <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="namaDonatur"
              name="namaDonatur"
              value={formData.namaDonatur}
              onChange={handleInputChange}
              placeholder="Masukkan nama lengkap Anda"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition ${
                errors.namaDonatur ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            />
            {errors.namaDonatur && <p className="text-red-500 text-sm mt-1">{errors.namaDonatur}</p>}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
              Email <span className="text-slate-400 text-xs">(Opsional)</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="nama@email.com"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition ${
                errors.email ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Nomor WhatsApp */}
          <div>
            <label htmlFor="nomorWhatsApp" className="block text-sm font-semibold text-slate-700 mb-2">
              Nomor WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="nomorWhatsApp"
              name="nomorWhatsApp"
              value={formData.nomorWhatsApp}
              onChange={handleInputChange}
              placeholder="08xxxxxxxxxx"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition ${
                errors.nomorWhatsApp ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            />
            {errors.nomorWhatsApp && <p className="text-red-500 text-sm mt-1">{errors.nomorWhatsApp}</p>}
          </div>

          {/* Jumlah Donasi */}
          <div>
            <label htmlFor="jumlahDonasi" className="block text-sm font-semibold text-slate-700 mb-2">
              Jumlah Donasi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-2 text-slate-600 font-semibold">Rp</span>
              <input
                type="text"
                id="jumlahDonasi"
                name="jumlahDonasi"
                value={formatCurrency(formData.jumlahDonasi)}
                onChange={handleJumlahChange}
                placeholder="250.000"
                className={`w-full pl-12 pr-4 py-2 border rounded-lg focus:outline-none transition ${
                  errors.jumlahDonasi ? "border-red-500" : "border-slate-300"
                }`}
                onFocus={(e) => {
                  e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
                }}
                onBlur={(e) => {
                  e.target.style.boxShadow = ""
                }}
              />
            </div>
            {errors.jumlahDonasi && <p className="text-red-500 text-sm mt-1">{errors.jumlahDonasi}</p>}
          </div>

          {/* Tanggal Transfer */}
          <div>
            <label htmlFor="tanggalTransfer" className="block text-sm font-semibold text-slate-700 mb-2">
              Tanggal Transfer <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="tanggalTransfer"
              name="tanggalTransfer"
              value={formData.tanggalTransfer}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition ${
                errors.tanggalTransfer ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            />
            {errors.tanggalTransfer && <p className="text-red-500 text-sm mt-1">{errors.tanggalTransfer}</p>}
          </div>

          {/* Metode Transfer */}
          <div>
            <label htmlFor="metodeTransfer" className="block text-sm font-semibold text-slate-700 mb-2">
              Metode Transfer <span className="text-red-500">*</span>
            </label>
            <select
              id="metodeTransfer"
              name="metodeTransfer"
              value={formData.metodeTransfer}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition ${
                errors.metodeTransfer ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            >
              <option value="">Pilih metode transfer</option>
              <option value="Bank BRI">Bank BRI</option>
              <option value="Bank BNI">Bank BNI</option>
              <option value="Bank Mandiri">Bank Mandiri</option>
              <option value="DANA">DANA</option>
              <option value="OVO">OVO</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            {errors.metodeTransfer && <p className="text-red-500 text-sm mt-1">{errors.metodeTransfer}</p>}
          </div>

          {/* Bukti Transfer */}
          <div>
            <label htmlFor="buktiTransfer" className="block text-sm font-semibold text-slate-700 mb-2">
              Bukti Transfer <span className="text-red-500">*</span>
            </label>
            <div
              className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center transition cursor-pointer"
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#155dfc"
                e.currentTarget.style.backgroundColor = "rgba(21, 93, 252, 0.02)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#cbd5e1"
                e.currentTarget.style.backgroundColor = "transparent"
              }}
            >
              <input
                type="file"
                id="buktiTransfer"
                name="buktiTransfer"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="buktiTransfer" className="cursor-pointer block">
                {imagePreview ? (
                  <div>
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview bukti transfer"
                      className="max-w-xs h-auto mx-auto rounded-lg mb-2"
                    />
                    <p className="text-slate-600 font-medium text-sm">Klik untuk mengubah gambar</p>
                  </div>
                ) : (
                  <div>
                    <ImageIcon className="w-12 h-12 mx-auto mb-2" style={{ color: "#155dfc" }} />
                    <p className="text-slate-600 font-medium">Klik untuk unggah gambar</p>
                    <p className="text-slate-400 text-sm mt-1">JPG, JPEG, atau PNG (Maks. 5MB)</p>
                  </div>
                )}
              </label>
            </div>
            {errors.buktiTransfer && <p className="text-red-500 text-sm mt-1">{errors.buktiTransfer}</p>}
          </div>

          {/* Catatan Tambahan */}
          <div>
            <label htmlFor="catatanTambahan" className="block text-sm font-semibold text-slate-700 mb-2">
              Catatan Tambahan <span className="text-slate-400 text-xs">(Opsional)</span>
            </label>
            <textarea
              id="catatanTambahan"
              name="catatanTambahan"
              value={formData.catatanTambahan}
              onChange={handleInputChange}
              placeholder="Contoh: Untuk acara reuni 2025"
              rows={3}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition resize-none ${
                errors.catatanTambahan ? "border-red-500" : "border-slate-300"
              }`}
              onFocus={(e) => {
                e.target.style.boxShadow = "0 0 0 3px rgba(21, 93, 252, 0.1), 0 0 0 1px #155dfc"
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = ""
              }}
            />
            {errors.catatanTambahan && <p className="text-red-500 text-sm mt-1">{errors.catatanTambahan}</p>}
          </div>

          {/* Status Konfirmasi */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Status Konfirmasi</label>
            <div className="flex items-center px-4 py-3 border-2 border-black rounded-lg bg-white">
              <div className="w-4 h-4 rounded-full border-2 border-black" />
              <span className="ml-3 text-black font-medium">Menunggu Verifikasi</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full text-white font-bold py-3 rounded-lg transition transform hover:scale-105 active:scale-95"
            style={{
              backgroundColor: "#155dfc",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#0d47a1"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#155dfc"
            }}
          >
            Kirim Konfirmasi Donasi
          </button>

          {/* Footer Text */}
          <p className="text-center text-slate-500 text-xs mt-6">
            Pastikan semua data yang Anda masukkan sudah benar sebelum mengajukan
          </p>
        </form>
      </div>
    </div>
  )
}
