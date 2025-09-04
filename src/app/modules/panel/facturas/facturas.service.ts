// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    Invoice,
    INVOICE_STATUS,
    InvoiceStatus,
} from '@interfaces/facturas.interface'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { environment } from '@env/environment'

@Injectable({
    providedIn: 'root',
})
export class FacturasService {
    /**
     * Variable que contiene el cliente HTTP para realizar solicitudes
     * @param {HttpClient} http - Cliente HTTP para realizar solicitudes
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * Variable que contiene la lista de facturas
     * @param {Invoice[]} allInvoices - Lista de facturas
     */
    private allInvoices: Invoice[] = [
        {
            numero: '123257FA40',
            fecha: '29/01/2025',
            monto: 7372.97,
            estatus: 'Programada para pago',
        },
        {
            numero: '123257F4A0',
            fecha: '29/01/2025',
            monto: 7372.97,
            estatus: 'Pagada',
        },
        {
            numero: '123259F197',
            fecha: '29/01/2025',
            monto: 8769.6,
            estatus: 'Pagada',
        },
        {
            numero: '2423933FEB',
            fecha: '30/01/2025',
            monto: 1994.84,
            estatus: 'En proceso de cancelación',
        },
        {
            numero: '2201190B87',
            fecha: '18/02/2025',
            monto: 3477.06,
            estatus: 'Pagada',
        },
        {
            numero: '740517C616',
            fecha: '18/02/2025',
            monto: 4139.86,
            estatus: 'Programada para pago',
        },
        {
            numero: '2379488B27',
            fecha: '18/02/2025',
            monto: 2905.8,
            estatus: 'Programada para pago',
        },
        {
            numero: '250239F80A',
            fecha: '18/02/2025',
            monto: 31351.32,
            estatus: 'Programada para pago',
        },
        {
            numero: '7336323506',
            fecha: '18/02/2025',
            monto: 22522.98,
            estatus: 'Programada para pago',
        },
        {
            numero: '236843D7D2',
            fecha: '18/02/2025',
            monto: 16168.98,
            estatus: 'Programada para pago',
        },
        {
            numero: '20505247AD',
            fecha: '18/02/2025',
            monto: 4914.05,
            estatus: 'Pagada',
        },
        {
            numero: '72637BAED8',
            fecha: '18/02/2025',
            monto: 22019.64,
            estatus: 'Programada para pago',
        },
        {
            numero: '17814862FE',
            fecha: '18/02/2025',
            monto: 2134.99,
            estatus: 'Pagada',
        },
        {
            numero: '1780322BAB',
            fecha: '18/02/2025',
            monto: 7414.5,
            estatus: 'Pagada',
        },
    ]

    /**
     * Variable que contiene los encabezados de la tabla de facturas
     * @param {string[]} columnsInvoiceDataTable - Encabezados de la tabla de facturas
     */
    private columnsInvoiceDataTable: string[] = [
        'No. de factura',
        'Fecha',
        'Monto',
        'Estatus',
        'Acciones',
    ]

    /**
     * Variable que contiene las opciones de estatus de las facturas
     * @param {InvoiceStatus[]} statusOptions - Opciones de estatus de las facturas
     */
    private statusOptions: InvoiceStatus[] = [...INVOICE_STATUS]

    /**
     * Devuelve todas las facturas
     * @returns {Invoice[]} Lista de facturas
     * @public
     */
    public getInvoices(): Invoice[] {
        return [...this.allInvoices]
    }

    /**
     * Devuelve los encabezados de la tabla de facturas
     * @returns {string[]} Encabezados de la tabla de facturas
     * @public
     */
    public getColumnsInvoiceDataTable(): string[] {
        return [...this.columnsInvoiceDataTable]
    }

    /**
     * Devuelve las opciones de estatus de las facturas
     * @returns {InvoiceStatus[]} Opciones de estatus de las facturas
     * @public
     */
    public getStatusOptions(): InvoiceStatus[] {
        return [...this.statusOptions]
    }

    /**
     * Envia una solicitud HTTP POST para obtener las facturas
     * @param {FormData} formData - Datos del formulario a enviar
     * @returns {Observable<any>} Observable que emite la respuesta de la solicitud
     * @public
     */
    public getInvoicesRequest(formData: FormData): Observable<any> {
        return this.http.post(`${environment.API_URL}/Facturas.aspx`, formData)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
