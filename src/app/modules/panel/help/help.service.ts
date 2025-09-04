// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { catchError, defer, map, Observable, of } from 'rxjs'
import { Help } from '@interfaces/common.interface'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'

/**
 * Servicio de gestión de manuales de ayuda
 * @class HelpService
 * @description Proporciona funcionalidades para acceder y verificar los manuales
 * de ayuda del sistema. Gestiona la lista de manuales disponibles y su accesibilidad.
 */
@Injectable({
    providedIn: 'root',
})
export class HelpService {
    /**
     * Cliente HTTP para realizar peticiones
     * @private
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * Ruta base para los archivos de manuales
     * @private
     */
    private basePath = 'manuales/gallegos_nuevos'

    /**
     * Lista de manuales disponibles en el sistema
     * @public
     * @type {Help[]}
     * @description Contiene información sobre todos los manuales disponibles,
     * incluyendo títulos y rutas de archivo
     */
    public manuals: Help[] = [
        {
            title: 'Introducción al sistema',
            path: '1-INTRODUCCION-PORTAL-DE-PROVEEDORES.pdf',
        },
        {
            title: 'Consultar detalle de proveedor',
            path: '2-CONSULTAR-DETALLE-DE-PROVEEDOR.pdf',
        },
        {
            title: 'Consultar Manuales de ayuda',
            path: '3-CONSULTAR-AYUDAS.pdf',
        },
        {
            title: 'Sección de contacto',
            path: '4-CONTACTO.pdf',
        },
        {
            title: 'Consultar conceptos del SAT',
            path: '5-CONSULTAR-CONCEPTOS-DEL-SAT.pdf',
        },
        {
            title: 'Consultar estado de cuenta',
            path: '6-CONSULTAR-ESTADO-DE-CUENTA.pdf',
        },
        {
            title: 'Sección de facturas',
            path: '7-SECCION-FACTURAS.pdf',
        },
        {
            title: 'Sección de órdenes de compra',
            path: '8-SECCION-ORDENES-DE-COMPRA.pdf',
        },
        {
            title: 'Sección de complementos de pago',
            path: '9-SECCION-COMPLEMENTOS-DE-PAGO.pdf',
        },
    ]

    /**
     * Verifica la existencia de un manual específico
     * @public
     * @param {Help} manual - Manual a verificar
     * @returns {Observable<boolean>} Observable que emite true si el manual existe y es accesible
     * @description Realiza una petición HEAD para verificar si el archivo del manual
     * está disponible en el servidor
     */
    public checkManual(manual: Help): Observable<boolean> {
        return defer(() =>
            this.http.head(manual.path, {
                observe: 'response',
            }),
        ).pipe(
            map((res) => res.status === 200),
            catchError(() => of(false)),
        )
    }

    /**
     * Obtiene la lista completa de manuales con rutas absolutas
     * @public
     * @returns {Help[]} Array de manuales con rutas completas
     * @description Genera una nueva lista de manuales añadiendo la ruta base
     * a cada ruta de archivo individual
     */
    public getManuals(): Help[] {
        return this.manuals.map((manual) => ({
            ...manual,
            path: `${this.basePath}/${manual.path}`,
        }))
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
