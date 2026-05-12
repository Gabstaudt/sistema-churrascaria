'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, QrCode, Barcode } from 'lucide-react'

interface ComandaSearchProps {
  onSearch: (termo: string) => void
  placeholder?: string
}

export function ComandaSearch({ onSearch, placeholder = 'Número, QR Code ou Código de Barras' }: ComandaSearchProps) {
  const [termo, setTermo] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (termo.trim()) {
      onSearch(termo.trim())
    }
  }

  const handleSimularQrCode = () => {
    // Simular leitura de QR Code
    const qrCodes = ['COMANDA001', 'COMANDA002', 'COMANDA003', 'COMANDA004', 'COMANDA005']
    const randomQr = qrCodes[Math.floor(Math.random() * qrCodes.length)]
    setTermo(randomQr)
    onSearch(randomQr)
  }

  const handleSimularCodigoBarras = () => {
    // Simular leitura de código de barras
    const codigos = ['7891234567890', '7891234567891', '7891234567892', '7891234567893', '7891234567894']
    const randomCodigo = codigos[Math.floor(Math.random() * codigos.length)]
    setTermo(randomCodigo)
    onSearch(randomCodigo)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          className="pl-10"
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1 sm:flex-none">
          <Search className="mr-2 h-4 w-4" />
          Buscar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleSimularQrCode}
          title="Simular leitura de QR Code"
        >
          <QrCode className="h-4 w-4" />
          <span className="sr-only">QR Code</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleSimularCodigoBarras}
          title="Simular leitura de código de barras"
        >
          <Barcode className="h-4 w-4" />
          <span className="sr-only">Código de Barras</span>
        </Button>
      </div>
    </form>
  )
}
