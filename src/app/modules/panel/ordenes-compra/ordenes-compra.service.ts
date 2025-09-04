// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    PurchaseOrder,
    PurchaseOrderData,
    PurchaseOrderDetail,
    PurchaseOrderInvoice,
} from '@interfaces/ordenes-compra.interface'
import { BehaviorSubject, defer, Observable } from 'rxjs'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'
import { format } from '@formkit/tempo'

/**
 * Servicio para la gestión de órdenes de compra
 * Inyecta HttpClient para peticiones HTTP
 * @class OrdenesDeCompraService
 */
@Injectable({
    providedIn: 'root',
})
export class OrdenesDeCompraService {
    /**
     * Servicio para consumo de peticiones http/https mediante inject()
     * @private
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * BehaviorSubject para manejar el estado de las órdenes de compra
     * @private
     */
    private purchaseOrdersSource = new BehaviorSubject<PurchaseOrder[]>([])

    /**
     * Observable para suscribirse a las órdenes de compra
     * @public
     */
    public purchaseOrder$ = this.purchaseOrdersSource.asObservable()

    /**
     * Encabezados de la tabla de órdenes de compra
     * @private
     */
    private purchaseOrderHeaders = [
        'No. Orden',
        'Fecha',
        'Monto',
        'Estatus',
        'Cuenta bancaria',
        'Consultar',
        'Contacto',
    ]

    /**
     * Encabezados de la tabla de detalles de órdenes de compra
     * @private
     */
    private purchaseOrderDetailHeaders = [
        'Artículo',
        'Descripción',
        'Cantidad',
        'U.M.',
        'Precio unitario',
        'Subtotal',
    ]

    /**
     * Obtiene el HTML de los detalles de pago de una orden de compra
     * @param items - Órdenes de compra
     * @param includeTotal - Indica si se incluye el total
     * @returns {string} - HTML de la tabla de detalles de la factura
     * @public
     */
    public getTablePaymentDetailsInvoice({
        items,
        includeTotal,
    }: {
        items: { numero: string; monto: number }[]
        includeTotal: boolean
    }): string {
        const currency = new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })

        const rows = items
            .map(
                (item) => `
                    <tr class="hover:bg-gray-50 transition-colors text-sm">
                        <td class="px-4 py-2 bg-gray-100">${item.numero}</td>
                        <td class="px-4 py-2 bg-green-100">${currency.format(
                            item.monto,
                        )}</td>
                        ${
                            includeTotal
                                ? `
                                <td class="px-4 py-2 bg-yellow-100"></td>
                            `
                                : ''
                        }
                    </tr>
                `,
            )
            .join('')

        const totalHeader = includeTotal
            ? `
                <th scope="col" class="px-4 py-3"> Total </th>
            `
            : ''

        const totalRow = includeTotal
            ? `
                <tr class="hover:bg-gray-50 transition-colors text-sm">
                    <td class="px-4 py-2"></td>
                    <td class="px-4 py-2"></td>
                    <td class="px-4 py-2 font-semibold bg-yellow-100">${currency.format(
                        items.reduce((prev, curr) => prev + curr.monto, 0),
                    )}</td>
                </tr>
            `
            : ''

        return `
            <div class="overflow-x-auto rounded-lg border border-gray-200 shadow-md">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50 text-sm font-medium text-gray-500 uppercase tracking-wider text-center">
                        <tr>
                            <th scope="col" class="px-4 py-3">
                                Orden de Compra
                            </th>
                            <th scope="col" class="px-4 py-3">
                                Monto
                            </th>
                            ${totalHeader}
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-300 text-center">
                        ${rows}
                        ${totalRow}
                    </tbody>
                </table>
            </div>
            <strong class="text-sm mt-4 text-center"> Favor de seleccionar un archivo XML </strong>
        `
    }

    /**
     * Obtiene los encabezados de la tabla de órdenes de compra
     * @returns {string[]}
     */
    public getPurchaseOrderHeaders(): string[] {
        return [...this.purchaseOrderHeaders]
    }

    public getPurchaseOrderDetailHeaders(): string[] {
        return [...this.purchaseOrderDetailHeaders]
    }

    /**
     * Formatea una fecha al formato DD/MM/YYYY en la zona horaria de México
     * @param {string} dateStr - Fecha en formato string a formatear
     * @returns {string} Fecha formateada en el formato especificado
     * @public
     */
    public formatDates(dateStr: string): string {
        return format({
            date: new Date(dateStr),
            format: 'DD-MM-YYYY',
            tz: 'America/Mexico_City',
            locale: 'es-MX',
        })
    }

    /**
     * Formatea las órdenes de compra para mostrarlas en la tabla
     * @param {any[]} purchaseOrders - Órdenes de compra
     * @returns {PurchaseOrder[]}
     */
    public formatPurchaseOrders(purchaseOrders: any[]): PurchaseOrder[] {
        return purchaseOrders.map(({ noFactura, fecha, monto, status }) => ({
            numero: noFactura,
            fecha,
            monto,
            estatus: status,
        }))
    }

    /**
     * Formatea una orden de compra para mostrarla en la tabla
     * @param {any[]} purchaseOrderData - Orden de compra
     * @returns {PurchaseOrderData[]}
     */
    public formatPurchaseOrder(purchaseOrderData: any[]): PurchaseOrderData[] {
        return purchaseOrderData.map(
            ({
                noorden,
                tipoin,
                status,
                noobra,
                nombre,
                direccion,
                condiciones,
                condiciondia,
                observaciones,
                fecha,
                porfle,
                monfle,
                poriva,
            }) => ({
                fecha: this.formatDates(fecha),
                numero: noorden.toString(),
                estatus: status.trim(),
                obra: noobra.toString(),
                nombre: nombre.trim(),
                direccion: direccion.trim(),
                condiciones: condiciones,
                dias: condiciondia,
                observaciones: observaciones.trim(),
                porcentajeFlete: porfle,
                porcentajeIva: poriva,
                tipo: tipoin,
                montoFlete: monfle,
            }),
        )
    }

    /**
     * Formatea la factura de una orden de compra
     * @param {any[]} invoice - Factura
     * @returns {PurchaseOrderInvoice[]}
     */
    public formatPurchaseOrderInvoice(invoice: any[]): PurchaseOrderInvoice[] {
        return invoice.map(({ fxp_num }) => ({
            numero: fxp_num,
        }))
    }

    /**
     * Formatea los detalles de una orden de compra
     * @param {any[]} details - Detalles de la orden de compra
     * @returns {PurchaseOrderDetail[]}
     */
    public formatPurchaseOrderDetail(details: any[]): PurchaseOrderDetail[] {
        return details.map(
            ({
                nombre,
                descripcion,
                um,
                cant,
                precio,
                iva,
                retiva,
                retisr,
                observaciones,
            }) => ({
                articulo: nombre.trim(),
                descripcion: descripcion.trim(),
                cantidad: cant,
                um: um.trim(),
                precioUnitario: precio,
                iva: iva,
                retencionIva: retiva,
                retencionIsr: retisr,
                observaciones: observaciones.trim(),
                subtotal: precio * cant,
            }),
        )
    }

    /**
     * Actualiza la lista de órdenes de compra a través del BehaviorSubject
     * @param {any[]} data - Datos de las órdenes de compra
     */
    public updatePurchaseOrders(data: any[]) {
        this.purchaseOrdersSource.next(data)
    }

    /**
     * Realiza una petición HTTP para obtener las órdenes de compra
     * @returns {Observable<any>}
     */
    public purchaseOrdersRequest(): Observable<any> {
        return defer(() =>
            this.http.post(`${environment.API_URL}/OrdenesCompra.aspx`, {}),
        )
    }

    /**
     * Realiza una petición HTTP para obtener una orden de compra específica
     * @param {FormData} formData - Datos del formulario
     * @returns {Observable<any>}
     */
    public getPurchaseOrder(formData: FormData): Observable<any> {
        return defer(() =>
            this.http.post(`${environment.API_URL}/OrdenCompra.aspx`, formData),
        )
    }

    /**
     * Realiza una petición HTTP para cambiar la cuenta bancaria de una orden de compra
     * @param cuenta - Nueva cuenta bancaria
     * @param orden - Número de orden de compra
     * @returns {Observable<any>}
     */
    public changeBankAccountRequst({
        cuenta,
        orden,
    }: {
        cuenta: string
        orden: string
    }): Observable<any> {
        return defer(() =>
            this.http.get(
                `${environment.API_URL_EXT}/OrdenCompra/OrdenCompra/CtaBco?cta=${cuenta}&orden=${orden}`,
            ),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
