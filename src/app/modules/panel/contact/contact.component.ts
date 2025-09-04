// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    FormBuilder,
    FormGroup,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { HelperService } from '@shared/services/helper.service'
import { PanelComponent } from '../panel.component'
import { ActivatedRoute } from '@angular/router'
import { CommonModule } from '@angular/common'

/**
 * Componente que maneja el formulario de contacto para dudas y comentarios
 * @class ContactComponent
 */
@Component({
    selector: 'app-contact',
    imports: [
        CommonModule,
        ReactiveFormsModule,
        PanelComponent,
        LoaderComponent,
    ],
    templateUrl: './contact.component.html',
    styleUrl: './contact.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class ContactComponent implements OnInit {
    /**
     * Servicio de FormBuilder inyectado para la creación del formulario
     * @private
     * @type {FormBuilder}
     */
    private fb: FormBuilder = inject(FormBuilder)
    private route = inject(ActivatedRoute)

    /**
     * Número de orden opcional obtenido de los parámetros de la ruta
     * @private
     */
    private orderNumber?: string

    /**
     * Servicio de utilidades helper inyectado
     * @private
     * @type {HelperService}
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Título del componente
     * @public
     * @type {string}
     */
    public title: string = 'Dudas y comentarios'

    /**
     * Indica si se está procesando el envío del formulario
     * @public
     * @type {boolean}
     */
    public isLoading: boolean = false

    /**
     * Indica si el loader está activo
     * @public
     * @type {boolean}
     */
    public isActiveLoader: boolean = false

    /**
     * Formulario reactivo para el contacto
     * @public
     * @type {FormGroup}
     */
    public contactForm: FormGroup = this.createContactForm()

    /**
     * Crea y configura el formulario de contacto
     * @private
     * @returns {FormGroup} Formulario de contacto con validaciones
     */
    private createContactForm(): FormGroup {
        return this.fb.group({
            message: ['', [Validators.required]],
        })
    }

    /**
     * Metodo del ciclo de vida de Angular que se ejecuta al inicializar el componente
     * @public
     * @returns {void}
     */
    public ngOnInit(): void {
        this.route.queryParams.subscribe((qs) => {
            this.orderNumber = qs['order']
        })
    }

    /**
     * Maneja el envío del formulario de contacto
     * Valida el formulario y muestra mensajes de respuesta apropiados
     * @public
     * @returns {void}
     */
    public sendEmail(): void {
        console.log(this.orderNumber)

        if (this.contactForm.invalid) {
            return void this.helperService.toastAlert({
                title: 'Por favor, ingresa tu mensaje',
                icon: 'error',
            })
        }

        // Realizar petición al servidor - Este codigo es temporal
        this.isLoading = true

        setTimeout(() => {
            this.isLoading = false

            this.isActiveLoader = true

            setTimeout(() => {
                this.isActiveLoader = false

                this.helperService.toastAlert({
                    title: 'Modulo en desarrollo',
                    icon: 'info',
                    timer: 1200,
                })

                this.contactForm.reset()
            }, 1500)
        }, 1500)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
