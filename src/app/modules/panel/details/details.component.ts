// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { PaymentDetailsComponent } from './payment-details/payment-details.component'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { InformationComponent } from './information/information.component'
import { ConditionsComponent } from './conditions/conditions.component'
import { PasswordsComponent } from './passwords/passwords.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { ContactsComponent } from './contacts/contacts.component'
import { HelperService } from '@shared/services/helper.service'
import { AuthService } from '@modules/auth/auth.service'
import { Tab } from '@interfaces/details.interface'
import { PanelComponent } from '../panel.component'
import { DetailsService } from './details.service'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'

/**
 * Componente de Detalles del Proveedor
 * @class DetailsComponent
 * @implements {OnInit}
 * @description Gestiona la visualización y manipulación de la información detallada del proveedor,
 * incluyendo información personal, contactos, detalles de pago y condiciones.
 */
@Component({
    selector: 'app-details',
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        InformationComponent,
        ContactsComponent,
        PaymentDetailsComponent,
        ConditionsComponent,
        PasswordsComponent,
        PanelComponent,
    ],
    templateUrl: './details.component.html',
    styleUrl: './details.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class DetailsComponent implements OnInit {
    /**
     * Servicio para gestionar los detalles del proveedor
     * @private
     */
    private detailService: DetailsService = inject(DetailsService)

    /**
     * Servicio de enrutamiento
     * @private
     */
    private router: Router = inject(Router)

    /**
     * Servicio de autenticación
     * @private
     */
    private authService: AuthService = inject(AuthService)

    /**
     * Servicio de utilidades
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Título de la sección de detalles
     * @public
     */
    public title = 'Información del proveedor'

    /**
     * Lista de pestañas disponibles
     * @public
     * @type {Tab[]}
     */
    public tabs: Tab[] = this.detailService.getTabs()

    /**
     * ID de la pestaña actualmente activa
     * @public
     */
    public activeTab: string = this.tabs[0].id

    /**
     * Inicializa el componente cargando los detalles del proveedor
     * @public
     * @implements OnInit
     */
    public ngOnInit(): void {
        this.loadDetails()
    }

    /**
     * Actualiza la pestaña activa
     * @public
     * @param {{ tabId: string }} - ID de la pestaña a activar
     */
    public setActiveTab({ tabId }: { tabId: string }) {
        this.activeTab = tabId
    }

    /**
     * Redirige al usuario a la página de contacto
     * @public
     */
    public redirectToContact() {
        this.router.navigate(['/contact'])
    }

    /**
     * Carga los detalles del proveedor
     * @public
     * @description Realiza una petición para obtener toda la información del proveedor,
     * incluyendo detalles personales, contactos y datos de pago. También verifica la
     * validez del token de sesión.
     */
    public loadDetails() {
        this.detailService.detailRequest().subscribe({
            next: (response) => {
                const { token, details, datosPago, contacts } = response

                if (token.toLowerCase().includes('invalid')) {
                    return void this.authService.logoutSession().subscribe({
                        complete: () =>
                            this.helperService.toastAlert({
                                title: 'Sesion Expirada',
                                icon: 'warning',
                                timer: 2000,
                                position: 'top',
                            }),
                    })
                }

                const {
                    Table: [info],
                } = details

                const { Table: contactos } = contacts

                const { Table: paymentDetails } = datosPago

                this.detailService.updateInformation(info)
                this.detailService.updateConditions(info)
                this.detailService.updateContacts(contactos)
                this.detailService.updatePaymentDetails(paymentDetails)
            },
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
