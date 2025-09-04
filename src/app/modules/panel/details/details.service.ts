// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    DetailCondition,
    DetailsContact,
    DetailsInformation,
    DetailsPaymentData,
    Tab,
} from '@interfaces/details.interface'
import { PaymentDetailsService } from './payment-details/payment-details.service'
import { InformationService } from './information/information.service'
import { ConditionsService } from './conditions/conditions.service'
import { ContactsService } from './contacts/contacts.service'
import { BehaviorSubject, defer, Observable } from 'rxjs'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'

/**
 * Servicio de Gestión de Detalles del Proveedor
 * @class DetailsService
 * @description Gestiona el estado y las operaciones relacionadas con los detalles
 * del proveedor, incluyendo información personal, contactos, datos de pago y condiciones.
 * Implementa un patrón de estado usando BehaviorSubject para manejar actualizaciones en tiempo real.
 */
@Injectable({
    providedIn: 'root',
})
export class DetailsService {
    /**
     * Cliente HTTP para realizar peticiones al servidor
     * @private
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * Servicios inyectados para el formateo de datos específicos
     * @private
     */
    private informationService: InformationService = inject(InformationService)
    private conditionsService: ConditionsService = inject(ConditionsService)
    private paymentDetailsService: PaymentDetailsService = inject(
        PaymentDetailsService,
    )
    private contactsService: ContactsService = inject(ContactsService)

    /**
     * Configuración de pestañas disponibles en la vista de detalles
     * @private
     * @type {Tab[]}
     */
    private tabs: Tab[] = [
        { id: 'information', name: 'Información' },
        { id: 'contacts', name: 'Contactos' },
        { id: 'payment', name: 'Datos de pago' },
        { id: 'conditions', name: 'Condiciones' },
        { id: 'password', name: 'Contraseña' },
    ]

    /**
     * BehaviorSubjects para manejar el estado de los diferentes tipos de datos
     * @private
     */
    private informationSource = new BehaviorSubject<DetailsInformation>(
        {} as DetailsInformation,
    )
    private contactsSource = new BehaviorSubject<DetailsContact[]>([])
    private paymentDetailsSource = new BehaviorSubject<DetailsPaymentData[]>([])
    private conditionsSource = new BehaviorSubject<DetailCondition>(
        {} as DetailCondition,
    )

    /**
     * Observables públicos para suscribirse a cambios en los datos
     * @public
     */
    public information$ = this.informationSource.asObservable()
    public contacts$ = this.contactsSource.asObservable()
    public paymentDetails$ = this.paymentDetailsSource.asObservable()
    public conditions$ = this.conditionsSource.asObservable()

    /**
     * Obtiene la lista de pestañas disponibles
     * @public
     * @returns {Tab[]} Copia del array de pestañas
     */
    public getTabs(): Tab[] {
        return [...this.tabs]
    }

    /**
     * Verifica si los datos ya han sido cargados
     * @public
     * @returns {boolean} Estado de carga de los datos
     */
    public isDataLoaded(): boolean {
        return localStorage.getItem('details.loaded') === 'true'
    }

    /**
     * Actualiza la información general del proveedor
     * @public
     * @param {any} data - Datos crudos de información
     */
    public updateInformation(data: any): void {
        const infoData = this.informationService.formatInformation(data)
        this.informationSource.next(infoData)
    }

    /**
     * Actualiza la lista de contactos del proveedor
     * @public
     * @param {any[]} data - Array de datos crudos de contactos
     */
    public updateContacts(data: any[]) {
        const contactsData = this.contactsService.formatContacts(data)
        this.contactsSource.next(contactsData)
    }

    /**
     * Actualiza los detalles de pago del proveedor
     * @public
     * @param {any} data - Datos crudos de detalles de pago
     */
    public updatePaymentDetails(data: any): void {
        const paymentData =
            this.paymentDetailsService.formatPaymentDetails(data)

        localStorage.setItem(
            'details.bankAccounts',
            JSON.stringify(paymentData),
        )

        this.paymentDetailsSource.next(paymentData)
    }

    /**
     * Actualiza las condiciones del proveedor
     * @public
     * @param {any} data - Datos crudos de condiciones
     */
    public updateConditions(data: any): void {
        const conditionsData = this.conditionsService.formatConditions(data)
        this.conditionsSource.next(conditionsData)
    }

    /**
     * Realiza una petición al servidor para obtener los detalles del proveedor
     * @public
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @description Utiliza defer para asegurar una nueva petición en cada suscripción
     */
    public detailRequest(): Observable<any> {
        return defer(() =>
            this.http.post(`${environment.API_URL}/Details.aspx`, {}),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
