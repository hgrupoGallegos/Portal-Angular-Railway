// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    PaymentComplement,
    PaymentComplementInvoices,
} from '@interfaces/complementos-pago.interface'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'
import { defer, Observable } from 'rxjs'
import { format } from '@formkit/tempo'

@Injectable({
    providedIn: 'root',
})
export class ComplementosDePagoService {
    /**
     * Variable que contiene el cliente HTTP para realizar solicitudes
     * @param {HttpClient} http - Cliente HTTP para realizar solicitudes
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * Variable que contiene los encabezados de la tabla de complementos de pago
     * @param {string[]} paymentComplementHeaders - Encabezados de la tabla de complementos de pago
     */
    private paymentComplementHeaders: string[] = [
        'Número de Pago',
        'Fecha',
        'Monto',
        'Facturas',
        'Contacto',
    ]

    /**
     * Devuelve los encabezados de la tabla de complementos de pago
     * @returns {string[]} Encabezados de la tabla de complementos de pago
     * @public
     */
    public getPaymentComplementHeaders(): string[] {
        return [...this.paymentComplementHeaders]
    }

    /**
     * Formatea una fecha al formato DD/MM/YYYY en la zona horaria de México
     * @param {string} dateStr - Fecha en formato string a formatear
     * @returns {string} Fecha formateada en el formato especificado
     * @public
     */
    public formatDates(dateStr: string): string {
        return format({
            date: dateStr,
            format: 'DD/MM/YYYY',
            tz: 'America/Mexico_City',
            locale: 'es-MX',
        })
    }

    /**
     * Formatea los datos de las facturas asociadas a los pagos
     * @param {any[]} facturas - Datos de las facturas a formatear
     * @returns {PaymentComplementInvoices[]}
     */
    public formatPaymentComplementInvoices(
        facturas: any[],
    ): PaymentComplementInvoices[] {
        return facturas.map(({ factura, monto, uuid }) => ({
            folio: factura,
            monto,
            uuid,
        }))
    }

    /**
     * Formatea los datos de los pagos para la tabla
     * @param {any[]} pagosData - Datos de los pagos a formatear
     * @returns {PaymentComplement[]}
     */
    public formatPaymentComplements(pagosData: any[]): PaymentComplement[] {
        return pagosData.map(({ pagnum, fecha, monto, facturas }) => ({
            numero: pagnum,
            fecha,
            monto,
            facturas: this.formatPaymentComplementInvoices(facturas),
        }))
    }

    public getTablePaymentComplements(items: PaymentComplement[]) {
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
                        <td class="px-4 py-2 bg-blue-100">${item.fecha}</td>
                        <td class="px-4 py-2 bg-green-100">${currency.format(
                            item.monto,
                        )}</td>
                        <td class="px-4 py-2 bg-yellow-100"></td>
                    </tr>
                `,
            )
            .join('')

        const total = currency.format(
            items.reduce((prev, curr) => prev + curr.monto, 0),
        )

        const totalRow = `
            <tr class="hover:bg-gray-50 transition-colors text-sm">
                <td class="px-4 py-2"></td>
                <td class="px-4 py-2"></td>
                <td class="px-4 py-2"></td>
                <td class="px-4 py-2 font-semibold bg-yellow-100">${total}</td>
            </tr>
        `

        return `
            <div class="overflow-x-auto rounded-lg border border-gray-200 shadow-md">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50 text-sm font-medium text-gray-500 uppercase tracking-wider text-center">
                        <tr>
                            <th scope="col" class="px-4 py-3">
                                Número de Pago
                            </th>
                            <th scope="col" class="px-4 py-3">
                                Fecha
                            </th>
                            <th scope="col" class="px-4 py-3">
                                Monto
                            </th>
                            <th scope="col" class="px-4 py-3">
                                Total
                            </th>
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
     * Realiza una solicitud para obtener los complementos de pago
     * @param fecha_inicio - Fecha de inicio del rango a consultar
     * @param fecha_fin - Fecha de fin del rango a consultar
     * @returns {Observable<any>} Observable con la respuesta de la solicitud
     * @public
     */
    public getPaymentComplementsRequest({
        fecha_inicio,
        fecha_fin,
    }: {
        fecha_inicio: string
        fecha_fin: string
    }): Observable<any> {
        const data = {
            id_proveedor: localStorage.getItem('providerId'),
            token: localStorage.getItem('providerToken'),
            fecha_inicio: this.formatDates(fecha_inicio),
            fecha_fin: this.formatDates(fecha_fin),
            url: `${environment.API_URL_EXT}/ComplementoPago/ComplementoPago/Get`,
        }

        return defer(() =>
            this.http.post(
                `${environment.WEB_API_URL}/portalProveedores/complementoPago/get`,
                data,
            ),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
