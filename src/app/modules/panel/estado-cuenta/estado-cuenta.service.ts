// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    catchError,
    defer,
    delay,
    EMPTY,
    map,
    Observable,
    of,
    switchMap,
    throwError,
} from 'rxjs'
import { StatementMovement } from '@interfaces/estado-cuenta.interface'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'
import { format } from '@formkit/tempo'

/**
 * Servicio que maneja la lógica del estado de cuenta
 * Gestiona las operaciones relacionadas con movimientos y resúmenes de cuenta
 * @class EstadoCuentaService
 */
@Injectable({
    providedIn: 'root',
})
export class EstadoCuentaService {
    /**
     * Servicios inyectados
     * @private
     */
    private helperService: HelperService = inject(HelperService)
    private http: HttpClient = inject(HttpClient)

    /**
     * Encabezados para la tabla de movimientos
     * @private
     * @readonly
     */
    private movementsDataTableHeaders: string[] = [
        'Tipo',
        'Número',
        'Fecha',
        'Cargo',
        'Abono',
        'Saldo',
    ]

    /**
     * Encabezados para la tabla de resumen
     * @private
     * @readonly
     */
    private summaryDataTableHeaders: string[] = [
        'Saldo Inicial',
        'Total Cargos',
        'Total Abonos',
        'Saldo Final',
    ]

    /**
     * Formatea una fecha al formato DD/MM/YYYY en la zona horaria de México
     * @param {string} dateStr - Fecha en formato string a formatear
     * @returns {string} Fecha formateada en el formato especificado
     * @public
     */
    public formatDates(dateStr: string): string {
        return format({
            date: new Date(dateStr),
            format: 'DD/MM/YYYY',
            tz: 'America/Mexico_City',
            locale: 'es-MX',
        })
    }

    /**
     * Formatea los movimientos del estado de cuenta y calcula los saldos
     * @param {any[]} movements - Array de movimientos sin procesar
     * @param {number} saldo - Saldo inicial para el cálculo
     * @returns {StatementMovement[]} Array de movimientos formateados
     * @public
     */
    public formatMovements({
        movements,
        saldo,
    }: {
        movements: any[]
        saldo: number
    }): StatementMovement[] {
        const _movements: StatementMovement[] = movements.map((mov: any) => ({
            tipo: mov.tipo.trim(),
            numero: mov.fxp_num.trim(),
            fecha: this.formatDates(mov.fxp_fecha),
            cargo: mov.cargo,
            abono: mov.abono,
            saldo: saldo + mov.cargo - mov.abono,
        }))

        return _movements.map((mov) =>
            this.helperService.replaceEmptyStrings(mov),
        )
    }

    /**
     * Obtiene los encabezados de la tabla de movimientos
     * @returns {string[]} Array con los encabezados de la tabla de movimientos
     * @public
     */
    public getMovementsDataTableHeaders(): string[] {
        return [...this.movementsDataTableHeaders]
    }

    /**
     * Obtiene los encabezados de la tabla de resumen
     * @returns {string[]} Array con los encabezados de la tabla de resumen
     * @public
     */
    public getSummaryDataTableHeaders(): string[] {
        return [...this.summaryDataTableHeaders]
    }

    /**
     * @description Realiza una petición al servidor para obtener los movimientos del estado de cuenta
     * @param {FormData} formData - Datos del formulario para la petición
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @public
     */
    public estadoCuentaRequest(formData: FormData): Observable<any> {
        // Obtenemos la página inicial de la petición
        const initialPage = formData.get('pag') ?? '1'

        // Inicializamos las variables de control
        let currentPage = parseInt(initialPage as string, 10)
        let totalDataLength = 0
        let allMovements: StatementMovement[] = []

        // Función para obtener una página de movimientos
        const fetchPage = (pageFormData: FormData): Observable<any> => {
            return this.http
                .post(`${environment.API_URL}/EstadoCuenta.aspx`, pageFormData)
                .pipe(
                    map((response: any) => {
                        const {
                            data: { Table: data },
                            tam,
                            token,
                        } = response

                        if (token && token.toLowerCase().includes('invalid')) {
                            return {
                                isInvalidToken: true,
                                token,
                            }
                        }

                        if (
                            tam &&
                            typeof tam === 'number' &&
                            totalDataLength === 0
                        ) {
                            totalDataLength = tam
                        }

                        allMovements = [...allMovements, ...data]

                        return {
                            response,
                            hasMorePages:
                                allMovements.length < totalDataLength &&
                                data.length > 0,
                            currentPage,
                        }
                    }),
                    catchError((error) => {
                        console.error('Error fetching page data:', error)
                        return of({
                            isError: true,
                            error,
                        })
                    }),
                )
        }

        // Función recursiva para obtener todas las páginas de movimientos
        const fetchAllPages = (pageFormData: FormData): Observable<any> => {
            return fetchPage(pageFormData).pipe(
                switchMap((result) => {
                    if (result?.isInvalidToken) {
                        console.warn(
                            'Invalid token detected, stopping data collection',
                        )
                        return EMPTY
                    }

                    if (result?.isError) {
                        console.error(
                            'Error in fetching data, stopping data collection',
                        )
                        return throwError(
                            () =>
                                result.error ||
                                new Error('Unknown error occurred'),
                        )
                    }

                    if (result?.hasMorePages) {
                        currentPage++
                        const newFormData = new FormData()

                        pageFormData.forEach((value, key) => {
                            if (key !== 'pag') {
                                newFormData.append(key, value)
                            }
                        })

                        newFormData.append('pag', currentPage.toString())

                        return of(result).pipe(
                            delay(1000),
                            switchMap(() => fetchAllPages(newFormData)),
                            map((nextResults) => nextResults),
                        )
                    }

                    const finalResponse = result.response
                    finalResponse.data.Table = allMovements
                    return of(finalResponse)
                }),
            )
        }

        // Realizamos la petición de todas las páginas para devolver la respuesta final
        return defer(() => fetchAllPages(formData)).pipe(
            map((finalResult) => finalResult),
            catchError((err) => {
                console.error('Error in estadoCuentaRequest:', err)
                return throwError(() => err)
            }),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
