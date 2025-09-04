// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { DetailsService } from '../details.service'
import { Component, inject, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'

/**
 * Componente de Condiciones del Proveedor
 * @class ConditionsComponent
 * @implements {OnInit}
 * @description Gestiona y muestra las condiciones comerciales y financieras del proveedor,
 * incluyendo anticipos, pagos, retenciones y líneas de crédito.
 */
@Component({
    selector: 'app-conditions',
    imports: [CommonModule, FormsModule, ReactiveFormsModule],
    templateUrl: './conditions.component.html',
    styleUrls: ['./conditions.component.css'],
})
export class ConditionsComponent implements OnInit {
    /**
     * Servicio para la construcción de formularios
     * @private
     */
    private fb: FormBuilder = inject(FormBuilder)

    /**
     * Servicio para gestionar los detalles del proveedor
     * @private
     */
    private detailsService: DetailsService = inject(DetailsService)

    /**
     * Formulario reactivo para las condiciones del proveedor
     * @public
     * @type {FormGroup}
     */
    public conditionsForm: FormGroup = this.createConditionsForm()

    /**
     * Obtiene los días de crédito del proveedor
     * @public
     * @returns {number} Número de días de crédito
     * @description Accede al observable de condiciones para obtener los días de crédito actuales
     */
    public get dias(): number {
        let dias = 0
        this.detailsService.conditions$.subscribe((conditions) => {
            dias = conditions.dias
        })
        return dias
    }

    /**
     * Inicializa el componente y suscribe a los cambios en las condiciones
     * @public
     * @implements OnInit
     * @description Actualiza el formulario cuando hay cambios en las condiciones del proveedor
     */
    public ngOnInit(): void {
        this.detailsService.conditions$.subscribe((conditions) => {
            this.conditionsForm.patchValue(conditions)
        })
    }

    /**
     * Crea el formulario de condiciones con sus validaciones
     * @private
     * @returns {FormGroup} Formulario configurado con los campos y validaciones necesarias
     * @description Define la estructura del formulario incluyendo:
     * - Anticipo (0-100%)
     * - Monto restante (calculado)
     * - Tipo de pago (deshabilitado)
     * - Línea de crédito (mínimo 0)
     * - IVA (0-100%)
     * - Retención IVA (0-100%)
     * - Retención ISR (0-100%)
     * - Vencimiento (deshabilitado)
     * - Pago por transferencia (deshabilitado)
     */
    private createConditionsForm(): FormGroup {
        return this.fb.group({
            anticipo: [
                0,
                [Validators.required, Validators.min(0), Validators.max(100)],
            ],
            restante: [100],
            tipoPago: [
                {
                    value: '',
                    disabled: true,
                },
                Validators.required,
            ],
            lineaCredito: [2500000, [Validators.required, Validators.min(0)]],
            iva: [
                16,
                [Validators.required, Validators.min(0), Validators.max(100)],
            ],
            retencionIva: [0, [Validators.min(0), Validators.max(100)]],
            retencionIsr: [0, [Validators.min(0), Validators.max(100)]],
            vencimiento: [
                {
                    value: '',
                    disabled: true,
                },
                Validators.required,
            ],
            pagoTransferencia: [
                {
                    value: false,
                    disabled: true,
                },
                [Validators.required],
            ],
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
