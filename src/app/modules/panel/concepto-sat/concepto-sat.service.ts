// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { SatConcept, SatDetails } from '@interfaces/concepto.interface'
import { DetailsService } from '../details/details.service'
import { BehaviorSubject, Observable, tap } from 'rxjs'
import { inject, Injectable } from '@angular/core'
import { format } from '@formkit/tempo'
import { HelperService } from '@shared/services/helper.service'

/**
 * Servicio que maneja la lógica de negocio relacionada con los conceptos SAT
 * @class ConceptoSatService
 */
@Injectable({
    providedIn: 'root',
})
export class ConceptoSatService {
    /**
     * Servicios inyectados
     * @private
     */
    private detailsService: DetailsService = inject(DetailsService)
    private helperService: HelperService = inject(HelperService)

    /**
     * BehaviorSubject que mantiene el estado de los conceptos SAT
     * @private
     */
    private satConceptsSource = new BehaviorSubject<SatConcept[]>([])

    /**
     * Observable público para los conceptos SAT
     * @public
     */
    public satConcepts$ = this.satConceptsSource.asObservable()

    /**
     * Encabezados de la tabla de conceptos SAT
     * @private
     */
    private tableHeaders: string[] = [
        'Clave Sat',
        'Descripción',
        'Retención',
        'Activo',
    ]

    /**
     * Formatea una fecha al formato DD/MM/YYYY en la zona horaria de México
     * @param {Object} params - Parámetros de la función
     * @param {string} params.date - Fecha a formatear
     * @returns {string} Fecha formateada
     * @private
     */
    private fechaAlta({ date }: { date: string }): string {
        return format({
            date: new Date(date),
            format: 'DD/MM/YYYY',
            tz: 'America/Mexico_City',
            locale: 'es-MX',
        })
    }

    /**
     * Obtiene los encabezados de la tabla
     * @returns {string[]} Array con los encabezados de la tabla
     * @public
     */
    public getTableHeaders(): string[] {
        return [...this.tableHeaders]
    }

    /**
     * Formatea los conceptos SAT recibidos del servidor
     * @param {any[]} concepts - Conceptos sin formatear
     * @returns {SatConcept[]} Conceptos formateados
     * @public
     */
    public formatSatConcepts(concepts: any): SatConcept[] {
        const cleanConcepts: SatConcept[] = concepts.map((concept: any) => ({
            claveSat: concept.clave.trim(),
            descripcion: concept.desc.trim(),
            retencion: concept.retencion,
            activo: concept.activo,
        }))

        return cleanConcepts.map((concept) =>
            this.helperService.replaceEmptyStrings(concept),
        )
    }

    /**
     * Formatea los detalles de un concepto SAT
     * @param {any} detail - Detalle sin formatear
     * @returns {SatDetails} Detalles formateados
     * @public
     */
    public formatSatConceptDetails(detail: any): SatDetails {
        const infoDetails: SatDetails = {
            clave: detail.clave.toString(),
            estado: detail.satestado.trim(),
            nombre: detail.razonsocial.trim(),
            fechaAlta: this.fechaAlta({ date: detail.fechalta }),
            applyCatalog: detail.sat,
        }

        return this.helperService.replaceEmptyStrings(infoDetails)
    }

    /**
     * Actualiza el BehaviorSubject con nuevos datos de conceptos SAT
     * @param {any[]} data - Nuevos datos de conceptos SAT
     * @public
     */
    public updateSatConcepts(data: any[]): void {
        const satConceptsData = this.formatSatConcepts(data)
        this.satConceptsSource.next(satConceptsData)
    }

    /**
     * Realiza la petición de conceptos SAT al servidor
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @public
     */
    public satConceptsRequest(): Observable<any> {
        return this.detailsService.detailRequest().pipe(
            tap((response) => {
                const { token, conceptoSAT } = response

                if (!token.toLowerCase().includes('invalid')) {
                    const { Table: satConcepts } = conceptoSAT

                    this.updateSatConcepts(satConcepts)
                }
            }),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
