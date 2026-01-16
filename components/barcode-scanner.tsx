"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { Button } from "@/components/ui/button"
import { ScanLine, Camera } from "lucide-react"

interface BarcodeScannerProps {
  onDetected: (barcode: string) => void
}

export function BarcodeScanner({ onDetected }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [permissionState, setPermissionState] = useState<"prompt" | "granted" | "denied" | "unsupported">("prompt")
  const router = useRouter()
  const { toast } = useToast()

  const requestCameraPermission = async () => {
    try {
      // Check if mediaDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setPermissionState("unsupported")
        setError("Camera access is not supported in your browser.")
        return
      }

      // Try to access the camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      // If successful, set the video source
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setPermissionState("granted")
        setError(null)
      }

      // In a real app, we would use a barcode scanning library like quagga.js or zxing
      // For this demo, we'll simulate a barcode detection after 3 seconds
      setTimeout(() => {
        // Simulate detecting a barcode
        const mockBarcode = "1234567890123" // Example barcode
        onDetected(mockBarcode)

        toast({
          title: "Barcode detected",
          description: `Barcode: ${mockBarcode}`,
        })

        // Redirect to product page
        router.push(`/product/1`) // In a real app, we would map the barcode to a product ID
      }, 3000)

      // Clean up function to stop the stream when component unmounts
      return () => {
        stream.getTracks().forEach((track) => track.stop())
      }
    } catch (err) {
      console.error("Error accessing camera:", err)

      // Check if it's a permission error
      if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        setPermissionState("denied")
        setError("Camera access was denied. Please grant permission to use this feature.")
      } else {
        setError(`Could not access camera: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }

  // Simulate barcode detection without camera
  const simulateBarcodeDetection = () => {
    toast({
      title: "Simulating barcode scan",
      description: "Processing...",
    })

    setTimeout(() => {
      const mockBarcode = "9876543210987" // Different example barcode
      onDetected(mockBarcode)

      toast({
        title: "Barcode detected",
        description: `Barcode: ${mockBarcode}`,
      })

      router.push(`/product/2`) // Different product for simulation
    }, 1500)
  }

  useEffect(() => {
    // Don't automatically request camera permission
    // Wait for user to click the button instead
    return () => {
      // This is just the cleanup function
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-full">
      {permissionState === "granted" ? (
        // Camera is active
        <div className="relative w-full h-full">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <div className="absolute inset-0 border-2 border-dashed border-green-500 m-8 pointer-events-none"></div>
          <ScanLine className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-green-500 w-8 h-8 animate-pulse" />
        </div>
      ) : (
        // Camera permission not yet granted or denied
        <div className="flex flex-col items-center justify-center p-6 text-center bg-gray-50 rounded-lg w-full max-w-md">
          {permissionState === "denied" ? (
            <>
              <div className="text-red-500 mb-4">{error}</div>
              <p className="mb-4">You can try these alternatives:</p>
              <Button onClick={simulateBarcodeDetection} className="mb-2">
                Simulate Barcode Scan
              </Button>
              <Button variant="outline" onClick={() => router.back()}>
                Go Back
              </Button>
            </>
          ) : permissionState === "unsupported" ? (
            <>
              <div className="text-amber-500 mb-4">{error}</div>
              <Button onClick={simulateBarcodeDetection} className="mb-2">
                Simulate Barcode Scan
              </Button>
              <Button variant="outline" onClick={() => router.back()}>
                Go Back
              </Button>
            </>
          ) : (
            <>
              <Camera className="w-16 h-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">Camera Access Required</h3>
              <p className="text-gray-500 mb-4">To scan barcodes, we need permission to use your camera.</p>
              <Button onClick={requestCameraPermission} className="mb-2">
                Allow Camera Access
              </Button>
              <Button variant="outline" onClick={simulateBarcodeDetection} className="mb-2">
                Simulate Barcode Scan
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
