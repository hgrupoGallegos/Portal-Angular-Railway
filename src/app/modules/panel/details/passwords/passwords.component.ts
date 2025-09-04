// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { CustomValidator } from '@shared/validators/CustomValidator'
import { HelperService } from '@shared/services/helper.service'
import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PasswordChange } from '@interfaces/details.interface'
import { PasswordsService } from './passwords.service'
import { AuthService } from '@modules/auth/auth.service'

/**
 * Componente de Gestión de Contraseñas
 * @class PasswordsComponent
 * @description Gestiona el cambio de contraseña del usuario, implementando
 * validaciones personalizadas y feedback visual durante el proceso.
 */
@Component({
    selector: 'app-passwords',
    imports: [CommonModule, FormsModule, ReactiveFormsModule, LoaderComponent],
    templateUrl: './passwords.component.html',
    styleUrl: './passwords.component.css',
})
export class PasswordsComponent {
    /**
     * Servicios inyectados para el manejo de formularios y utilidades
     * @private
     */
    private passwordsService: PasswordsService = inject(PasswordsService)
    private helperService: HelperService = inject(HelperService)
    private authService: AuthService = inject(AuthService)
    private fb: FormBuilder = inject(FormBuilder)

    /**
     * Formulario reactivo para el cambio de contraseña
     * @public
     * @type {FormGroup}
     */
    public passwordForm: FormGroup = this.createPasswordForm()

    /**
     * Estados de carga para feedback visual
     * @public
     * @type {boolean}
     */
    public isLoading: boolean = false
    public isActiveLoader: boolean = false

    /**
     * Crea y configura el formulario de cambio de contraseña
     * @private
     * @returns {FormGroup} Formulario con validaciones y suscripciones
     * @description Configura un formulario con:
     * - Campo para contraseña actual
     * - Campo para nueva contraseña
     * - Campo para confirmación de contraseña
     * - Validador personalizado para coincidencia de contraseñas
     * - Suscripciones para validación en tiempo real
     */
    private createPasswordForm(): FormGroup {
        const form = this.fb.group(
            {
                currentPassword: ['', Validators.required],
                newPassword: ['', [Validators.required]],
                confirmPassword: ['', Validators.required],
            },
            {
                validator: CustomValidator.passwordsMatch,
            },
        )

        form.get('newPassword')?.valueChanges.subscribe(() => {
            form.updateValueAndValidity({ onlySelf: true, emitEvent: false })
        })

        form.get('confirmPassword')?.valueChanges.subscribe(() => {
            form.updateValueAndValidity({ onlySelf: true, emitEvent: false })
        })

        return form
    }

    /**
     * Procesa el cambio de contraseña
     * @public
     * @description Gestiona el proceso de cambio de contraseña:
     * - Valida el formulario
     * - Muestra indicadores de carga
     * - Procesa la solicitud (actualmente en desarrollo)
     * - Muestra feedback al usuario
     *
     * @todo Implementar la integración con el servicio de cambio de contraseña
     * cuando el módulo esté completamente desarrollado
     */
    public changePassword(): void {
        this.isLoading = true

        const { currentPassword, newPassword, confirmPassword } = this
            .passwordForm.value as PasswordChange

        const formData = new FormData()
        formData.append('passactual', currentPassword)
        formData.append('pass1', newPassword)
        formData.append('pass2', confirmPassword)

        this.isLoading = true

        setTimeout(() => {
            this.isLoading = false

            this.isActiveLoader = true

            this.passwordsService.changePassword(formData).subscribe({
                next: async (response) => {
                    // En caso de usar el correo y el RFC, remover ": _correo" y ": _rfc"
                    const { done, msg, correo: _correo, rfc: _rfc } = response

                    if (done && !done.toLowerCase().includes('true')) {
                        return void this.helperService.toastAlert({
                            title: msg.length ? msg : 'Algo salio mal',
                            icon: 'error',
                            timer: 2000,
                            position: 'top',
                        })
                    }

                    this.authService.logoutSession().subscribe({
                        complete: () => {
                            this.helperService.toastAlert({
                                title: msg.length ? msg : 'Algo salio mal',
                                icon: 'info',
                                timer: 2000,
                                position: 'top',
                                timerProgressBar: true,
                            })
                        },
                    })
                },
                complete: () => {
                    this.isActiveLoader = false
                    this.isLoading = false
                },
            })
        }, 1500)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
