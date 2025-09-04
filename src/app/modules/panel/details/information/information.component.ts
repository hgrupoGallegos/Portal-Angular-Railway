// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms'
import { Component, inject, OnInit } from '@angular/core'
import { DetailsService } from '../details.service'
import { CommonModule } from '@angular/common'

/**
 * Componente de Información del Proveedor
 * @class InformationComponent
 * @implements {OnInit}
 * @description Gestiona y muestra la información general del proveedor,
 * incluyendo datos fiscales y personales. Implementa un formulario reactivo
 * con validaciones específicas según el tipo de persona (física o moral).
 */
@Component({
    selector: 'app-information',
    imports: [CommonModule, FormsModule, ReactiveFormsModule],
    templateUrl: './information.component.html',
    styleUrl: './information.component.css',
})
export class InformationComponent implements OnInit {
    /**
     * Servicios inyectados para el manejo de formularios y detalles
     * @private
     */
    private detailsService: DetailsService = inject(DetailsService)
    private fb: FormBuilder = inject(FormBuilder)

    /**
     * Formulario reactivo para la información del proveedor
     * @public
     * @type {FormGroup}
     */
    public informationForm: FormGroup = this.getInformationForm()

    /**
     * Determina si el proveedor es persona física
     * @public
     * @returns {boolean} true si es persona física, false si es moral
     * @description Observa los cambios en el tipo de persona para mostrar
     * u ocultar campos específicos en el formulario
     */
    public get isFisica(): boolean {
        let isFisica = false
        this.detailsService.information$.subscribe((info) => {
            isFisica = info.tipoPersona === 'fisica'
        })
        return isFisica
    }

    /**
     * Inicializa el componente y suscribe a los cambios de información
     * @public
     * @implements OnInit
     * @description Actualiza el formulario cuando hay cambios en la
     * información del proveedor
     */
    public ngOnInit(): void {
        this.detailsService.information$.subscribe((info) => {
            this.informationForm.patchValue(info)
        })
    }

    /**
     * Crea y configura el formulario de información
     * @public
     * @returns {FormGroup} Formulario con campos y validaciones
     * @description Define la estructura del formulario con los siguientes campos:
     * - Clave (requerido)
     * - Tipo de Persona (deshabilitado, requerido)
     * - RFC (requerido)
     * - CURP (opcional, solo para personas físicas)
     * - Nombre, Apellido Paterno, Apellido Materno (para personas físicas)
     * - Razón Social (requerido)
     * - Dirección Fiscal (requerido)
     * - Colonia (requerido)
     * - Ciudad (requerido)
     * - Email (requerido, formato válido)
     * - Código Postal (requerido)
     * - Estado (requerido)
     */
    public getInformationForm(): FormGroup {
        return this.fb.group({
            clave: ['', [Validators.required]],
            tipoPersona: [
                {
                    value: '',
                    disabled: true,
                },
                Validators.required,
            ],
            rfc: ['', [Validators.required]],
            curp: [''],
            nombre: [''],
            apellidoPaterno: [''],
            apellidoMaterno: [''],
            razonSocial: ['', [Validators.required]],
            direccionFiscal: ['', [Validators.required]],
            colonia: ['', [Validators.required]],
            ciudad: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            codigoPostal: ['', [Validators.required]],
            estado: ['', [Validators.required]],
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
