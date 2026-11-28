import { ref } from 'vue'
import type { ScannedReceipt, ReceiptScanState } from '~modules/receipt-scanner/domain/entities/ScannedReceipt'
import { ParseReceiptTextUseCase } from '~modules/receipt-scanner/application/use-cases/ParseReceiptTextUseCase'

/**
 * Thin Tesseract OCR Adapter
 * Delegates receipt text parsing to the pure domain ParseReceiptTextUseCase.
 * Lazily loads tesseract.js only when scanning on the client (keeps SSR bundle lean).
 */
export function useReceiptScanner() {
  const parser = new ParseReceiptTextUseCase()
  const state = ref<ReceiptScanState>({
    ocrText: null,
    scannedData: null,
    isProcessing: false,
    error: null
  })

  const scanReceipt = async (file: File): Promise<ScannedReceipt | null> => {
    state.value = {
      ocrText: null,
      scannedData: null,
      isProcessing: true,
      error: null
    }

    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('eng', 1, {
        logger: () => {}
      })

      const { data: { text: ocrText } } = await worker.recognize(file)
      await worker.terminate()

      if (!ocrText || ocrText.trim().length === 0) {
        throw new Error('No text could be extracted from image')
      }

      state.value.ocrText = ocrText
      const parsed = parser.execute(ocrText)
      state.value.scannedData = parsed
      return parsed
    } catch (error) {
      state.value.error = error instanceof Error ? error.message : 'Unknown error occurred'
      return null
    } finally {
      state.value.isProcessing = false
    }
  }

  const reset = () => {
    state.value = {
      ocrText: null,
      scannedData: null,
      isProcessing: false,
      error: null
    }
  }

  return {
    state,
    scanReceipt,
    reset
  }
}
