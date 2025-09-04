// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    FormBuilder,
    FormGroup,
    Validators,
    ReactiveFormsModule,
    FormsModule,
} from '@angular/forms'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { Component, inject, ViewEncapsulation } from '@angular/core'
import { CustomValidator } from '@shared/validators/CustomValidator'
import { HelperService } from '@shared/services/helper.service'
import { UserProvider } from '@interfaces/auth.interface'
import { AuthComponent } from '../auth.component'
import { CommonModule } from '@angular/common'
import { AuthService } from '../auth.service'
import { Router } from '@angular/router'

/**
 * Componente de inicio de sesión
 * @class LoginComponent
 * @description Maneja la autenticación tanto para administradores como para proveedores,
 * incluyendo formularios de login, filtrado de proveedores y gestión de estados de la interfaz
 */
@Component({
    selector: 'app-login',
    imports: [
        ReactiveFormsModule,
        CommonModule,
        FormsModule,
        AuthComponent,
        LoaderComponent,
    ],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class LoginComponent {
    /**
     * Inyección de dependencias
     * @private
     * @type {FormBuilder} fb - Servicio de formularios reactivos
     * @type {AuthService} authService - Servicio de autenticación
     * @type {HelperService} helperService - Servicio de utilidades
     * @type {Router} router - Servicio de enrutamiento
     */
    private fb: FormBuilder = inject(FormBuilder)
    private authService: AuthService = inject(AuthService)
    private helperService: HelperService = inject(HelperService)
    private router: Router = inject(Router)

    /**
     * Propiedades del componente
     * @public
     * @type {FormGroup} loginForm - Formulario de login para proveedores
     * @type {FormGroup} adminForm - Formulario de login para administradores
     * @type {boolean} isDropdownOpen - Estado de visibilidad del dropdown de proveedores
     * @type {boolean} isAdminAuthenticated - Estado de autenticación del administrador
     * @type {boolean} isLoading - Estado de carga de la autenticación de proveedores
     * @type {boolean} isLoadingAdmin - Estado de carga de la autenticación de administradores
     * @type {boolean} activeLoader - Estado de visibilidad del loader visual
     * @type {boolean} isHovered - Estado de hover sobre un proveedor
     * @type {UserProvider[]} dataProviders - Lista de proveedores
     * @type {any[]} filteredProviders - Lista de proveedores filtrados
     * @type {string} inputProvider - Texto ingresado en el input de proveedores
     */
    public loginForm: FormGroup = this.getLoginForm()
    public adminForm: FormGroup = this.getAdminForm()

    public isDropdownOpen: boolean = false
    public isAdminAuthenticated: boolean = false
    public isLoading: boolean = false
    public isLoadingAdmin: boolean = false
    public activeLoader: boolean = false
    public isHovered: boolean = false

    public inputProvider: string = ''
    public dataProviders: UserProvider[] = []
    public filteredProviders: any[] = []

    /**
     * Obtiene los datos del formulario de proveedor formateados para el envío
     * @readonly
     * @returns {FormData} Datos del formulario listos para enviar al servidor
     */
    public get loginProviderFormData(): FormData {
        const provCreds = this.loginForm.value

        const providerUsername = this.helperService.sanitizeInput(
            provCreds.providerUsername,
        )
        const providerPassword = this.helperService.sanitizeInput(
            provCreds.providerPassword,
        )

        const formData = new FormData()
        formData.append('user', providerUsername)
        formData.append('pass', providerPassword)

        return formData
    }

    /**
     * Obtiene los datos del formulario de administrador formateados para el envío
     * @readonly
     * @returns {Object} Datos del formulario de administrador
     */
    public get loginAdminFormData(): {
        filtro: string
        user: string
        pass: string
        portal: number
    } {
        const adminCreds = this.adminForm.value

        const adminUsername = this.helperService.sanitizeInput(
            adminCreds.adminUsername,
        )
        const adminPassword = this.helperService.sanitizeInput(
            adminCreds.adminPassword,
        )

        const { id } = this.helperService.getLogoAndColorByCurrentDomain()

        return {
            filtro: '',
            user: adminUsername,
            pass: adminPassword,
            portal: id,
        }
    }

    /**
     * Inicializa el formulario de login para proveedores
     * @description Incluye validaciones de campos requeridos y patrones de caracteres
     * @private
     * @returns {FormGroup} Formulario de login con validaciones
     */
    private getLoginForm(): FormGroup {
        return this.fb.group({
            providerUsername: [
                '',
                [
                    Validators.required,
                    Validators.pattern('^[a-zA-Z0-9._@-]*$'),
                    CustomValidator.sqlInjection,
                ],
            ],
            providerPassword: [
                '',
                [
                    Validators.required,
                    Validators.minLength(3),
                    Validators.pattern('^[^\'"\\\\%;]*$'),
                    CustomValidator.sqlInjection,
                ],
            ],
        })
    }

    /**
     * Inicializa el formulario de login para administradores
     * @description Incluye validaciones de campos requeridos y patrones de caracteres
     * @private
     * @returns {FormGroup} Formulario de administrador con validaciones
     */
    private getAdminForm(): FormGroup {
        return this.fb.group({
            adminUsername: [
                '',
                [
                    Validators.required,
                    Validators.pattern('^[a-zA-Z0-9._@-]*$'),
                    CustomValidator.sqlInjection,
                ],
            ],
            adminPassword: [
                '',
                [
                    Validators.required,
                    Validators.minLength(3),
                    Validators.pattern('^[^\'"\\\\%;]*$'),
                    CustomValidator.sqlInjection,
                ],
            ],
        })
    }

    /**
     * Navega a la página de recuperación de contraseña
     */
    public gotToRecoverPassword(): void {
        this.router.navigate(['/auth/recover-password'])
    }

    /**
     * Alterna la visibilidad del dropdown de proveedores
     */
    public toggleDropdown(): void {
        this.isDropdownOpen = !this.isDropdownOpen
    }

    /**
     * Filtra la lista de proveedores según el texto ingresado
     */
    public filterProviders(event: Event): void {
        const target = event.target as HTMLInputElement

        this.inputProvider = target.value.toLowerCase()

        this.filteredProviders = this.dataProviders.filter((provider) =>
            provider.nombre.toLowerCase().includes(this.inputProvider),
        )
    }

    /**
     * @description Resetea el estado de autenticación y limpia los datos del formulario
     * @public
     * @returns {void}
     */
    public onCloseAdminSession(): void {
        this.isAdminAuthenticated = false
        this.dataProviders = []
        this.filteredProviders = []
        this.adminForm.reset()
    }

    /**
     * Establece las credenciales de login para un proveedor seleccionado
     * @param {Object} params - Credenciales del proveedor
     * @param {string} params.nombre - Nombre del proveedor
     * @param {string} params.user - Usuario del proveedor
     * @param {string} params.password - Contraseña del proveedor
     */
    public setLoginCredentials({
        nombre,
        user,
        password,
    }: {
        nombre: string
        user: string
        password: string
    }): void {
        if (user.length === 0 || password.length === 0) {
            return void this.helperService.toastAlert({
                title: 'Usuario o contraseña vacíos',
                icon: 'error',
                position: 'top',
            })
        }

        this.loginForm.patchValue({
            providerUsername: user,
            providerPassword: password,
        })

        this.toggleDropdown()
    }

    /**
     * Realiza la autenticación del administrador
     * @description Envía las credenciales del administrador y maneja la respuesta,
     * actualizando la lista de proveedores si la autenticación es exitosa
     */
    public authenticateAdmin(): void {
        this.isLoadingAdmin = true

        this.authService.loginRequestAdmin(this.loginAdminFormData).subscribe({
            next: (response) => {
                const { proveedores, credenciales } = response

                if (!credenciales) {
                    return void this.helperService.toastAlert({
                        title: 'Credenciales incorrectas',
                        icon: 'error',
                        position: 'top',
                    })
                }

                if (Array.isArray(proveedores) && proveedores.length === 0) {
                    this.helperService.toastAlert({
                        title: 'No hay proveedores disponibles, favor de contactar al administrador',
                        position: 'top',
                        icon: 'info',
                    })
                }

                this.dataProviders = proveedores
                this.filteredProviders = this.dataProviders

                this.isAdminAuthenticated = true
            },
            error: (err) => {
                console.error(err)
                this.helperService.toastAlert({
                    title: 'Algo salio mal',
                    icon: 'error',
                })
            },
            complete: () => {
                this.isLoadingAdmin = false
            },
        })
    }

    /**
     * Realiza la autenticación del proveedor
     * @description Valida el formulario, envía las credenciales y maneja la respuesta del servidor.
     * Incluye un loader visual durante el proceso de autenticación
     */
    public authenticateProvider(): void {
        this.isLoading = true

        if (this.loginForm.invalid) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'Faltan campos por llenar',
                icon: 'error',
            })
        }

        setTimeout(() => {
            this.isLoading = false

            this.activeLoader = true

            this.authService
                .loginRequestProvider(this.loginProviderFormData)
                .subscribe({
                    next: (response) =>
                        this.authService.loginSession({
                            response,
                            loginProviderFormValues: this.loginForm.value,
                        }),
                    complete: () => {
                        this.isLoading = false
                        this.activeLoader = false
                    },
                    error: (err) => {
                        console.error(err)
                        this.isLoading = false
                        this.activeLoader = false
                        this.helperService.toastAlert({
                            title: 'Algo salió mal',
                            icon: 'error',
                        })
                    },
                })
        }, 1000)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
