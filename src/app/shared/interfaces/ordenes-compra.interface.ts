// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { Invoice } from './facturas.interface'

/**
 * Estados posibles para una orden de compra.
 */
export const PURCHASE_ORDER_STATUSES = ['En revisión', 'Autorizada'] as const

/**
 * Tipo que representa los estados de una orden de compra.
 */
export type PurchaseOrderStatus = (typeof PURCHASE_ORDER_STATUSES)[number]

/**
 * Representa una orden de compra, extendiendo las propiedades de una factura.
 * Se utiliza solo 'numero', 'fecha' y 'monto', añadiendo su estado específico.
 */
export interface PurchaseOrder
    extends Pick<Invoice, 'numero' | 'fecha' | 'monto'> {
    /**
     * Estado de la orden de compra.
     */
    estatus: PurchaseOrderStatus
}

export interface PurchaseOrderData {
    fecha: string
    numero: number
    estatus: string
    obra: number
    nombre: string
    direccion: string
    condiciones: number
    dias?: number
    observaciones: string
    porcentajeFlete: number
    porcentajeIva: number
    tipo: number
    montoFlete: number
}

export interface PurchaseOrderInvoice {
    numero: string
}

export interface PurchaseOrderDetail {
    articulo: string
    descripcion: string
    cantidad: number
    um: string
    precioUnitario: number
    iva: number
    retencionIva: number
    retencionIsr: number
    observaciones: string
    subtotal: number
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
