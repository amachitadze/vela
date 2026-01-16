"use client"

import { useEffect, useRef } from "react"
import JsBarcode from "jsbarcode"

interface BarcodeGeneratorProps {
  value: string
  options?: {
    format?: string
    width?: number
    height?: number
    displayValue?: boolean
    text?: string
    fontOptions?: string
    font?: string
    textAlign?: string
    textPosition?: string
    textMargin?: number
    fontSize?: number
    background?: string
    lineColor?: string
    margin?: number
    marginTop?: number
    marginBottom?: number
    marginLeft?: number
    marginRight?: number
  }
}

export function BarcodeGenerator({ value, options = {} }: BarcodeGeneratorProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (svgRef.current) {
      try {
        JsBarcode(svgRef.current, value, {
          format: "CODE128",
          lineColor: "#000",
          width: 2,
          height: 100,
          displayValue: true,
          ...options,
        })
      } catch (error) {
        console.error("Error generating barcode:", error)
      }
    }
  }, [value, options])

  return <svg ref={svgRef} className="w-full"></svg>
}
