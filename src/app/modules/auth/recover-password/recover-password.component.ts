// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    ReactiveFormsModule,
    FormsModule,
    FormGroup,
    FormBuilder,
    Validators,
} from '@angular/forms'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { HelperService } from '@shared/services/helper.service'
import { AuthComponent } from '../auth.component'
import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'

/**
 * Componente para la recuperación de contraseña
 * @class RecoverPasswordComponent
 * @description Maneja el proceso de recuperación de contraseña mediante RFC.
 * Actualmente es un módulo en desarrollo que muestra la interfaz básica y un flujo temporal.
 */
@Component({
    selector: 'app-recover-password',
    imports: [
        ReactiveFormsModule,
        CommonModule,
        FormsModule,
        AuthComponent,
        LoaderComponent,
    ],
    templateUrl: './recover-password.component.html',
    styleUrl: './recover-password.component.css',
})
export class RecoverPasswordComponent {
    private fb: FormBuilder = inject(FormBuilder)
    private router: Router = inject(Router)
    private helperService: HelperService = inject(HelperService)

    /**
     * Formulario reactivo para la recuperación de contraseña
     * @public
     */
    public recoverForm: FormGroup = this.getRecoverForm()

    /**
     * Estado de carga inicial
     * @public
     */
    public isLoading = false

    /**
     * Estado del loader secundario
     * @public
     */
    public isActiveLoader = false

    /**
     * Inicializa el formulario de recuperación de contraseña
     * @private
     * @returns {FormGroup} Formulario con validación de RFC requerido
     */
    private getRecoverForm(): FormGroup {
        return this.fb.group({
            rfc: ['', [Validators.required]],
        })
    }

    /**
     * Navega de vuelta a la página de login
     * @public
     */
    public goToLogin(): void {
        this.router.navigate(['/auth/login'])
    }

    /**
     * Procesa la solicitud de recuperación de contraseña
     * @public
     * @description Actualmente implementa un flujo temporal que simula el proceso
     * de recuperación y muestra un mensaje informativo sobre el estado en desarrollo.
     * TODO: Implementar la lógica real de recuperación de contraseña cuando esté disponible
     */
    public recoverPassword(): void {
        this.isLoading = true

        // Realizar petición al servidor - Este codigo es temporal
        setTimeout(() => {
            this.isLoading = false

            this.isActiveLoader = true

            setTimeout(() => {
                this.helperService.toastAlert({
                    title: 'Modulo en desarrollo',
                    icon: 'info',
                    timer: 3000,
                    position: 'top',
                })

                this.isActiveLoader = false

                this.router.navigate(['/auth/login'])
            }, 1500)
        }, 1500)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
