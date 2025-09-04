// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    catchError,
    defer,
    EMPTY,
    mergeMap,
    Observable,
    of,
    retry,
    tap,
    throwError,
} from 'rxjs'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'
import { Router } from '@angular/router'

/**
 * Servicio de autenticación para el manejo de sesiones y login de usuarios
 * @class AuthService
 * @description Maneja la autenticación de usuarios administradores y proveedores,
 * incluyendo inicio de sesión, cierre de sesión y gestión de tokens
 */
@Injectable({
    providedIn: 'root',
})
export class AuthService {
    /**
     * Servicios inyectados en el servicio de autenticación
     * @property {HelperService} helperService - Servicio de ayuda para funciones comunes
     * @property {HttpClient} http - Cliente HTTP para realizar peticiones al servidor
     * @property {Router} router - Router para redirigir a otras rutas
     */
    private helperService: HelperService = inject(HelperService)
    private http: HttpClient = inject(HttpClient)
    private router: Router = inject(Router)

    /**
     * Limpia todas las sesiones almacenadas y redirige al login
     * @returns {void}
     */
    public clearSessions(): void {
        localStorage.clear()
        this.router.navigate(['/auth/login'])
    }

    /**
     * Realiza la petición de inicio de sesión para administradores
     * @param {Object} formData - Datos del formulario de inicio de sesión del administrador
     * @returns {Observable<any>} Observable con la respuesta del servidor
     */
    public loginRequestAdmin(formData: {
        filtro: string
        user: string
        pass: string
        portal: number
    }): Observable<any> {
        return defer(() =>
            this.http.post(
                `${environment.API_URL_EXT}/ChromeExtension/ChromeExtension/filtro`,
                formData,
            ),
        )
    }

    /**
     * Realiza la petición de inicio de sesión para proveedores
     * @param {FormData} formData - Datos del formulario de inicio de sesión del proveedor
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @throws {Error} Error con typeError 'SESSION_EXPIRED' si la sesión ha expirado
     */
    public loginRequestProvider(formData: FormData): Observable<any> {
        return defer(() =>
            this.http.post(`${environment.API_URL}/Login.aspx`, formData),
        ).pipe(
            mergeMap((response: any) => {
                const { msg }: { msg?: string } = response

                return msg && msg?.toLowerCase()?.includes('expirada')
                    ? throwError(() => 'SESSION_EXPIRED')
                    : of(response)
            }),
            retry({
                count: 1,
                delay: 1000,
                resetOnSuccess: true,
            }),
            catchError((error) => {
                console.error(error)
                return throwError(() => error)
            }),
        )
    }

    /**
     * Almacena la información del proveedor en el localStorage
     * @param {Object} params - Parámetros del proveedor
     * @param {string} params.id - ID del proveedor
     * @param {string} params.name - Nombre del proveedor
     * @param {string} params.username - Nombre de usuario del proveedor
     * @param {string} params.token - Token de sesión del proveedor
     * @param {string} params.fecha_last_activity - Fecha de última actividad del proveedor
     * @param {string} params.fecha_conciliacion - Fecha de conciliación del proveedor
     * @returns {void}
     */
    public saveInfoInProv({
        id,
        name,
        username,
        token,
        fecha_last_activity,
        fecha_conciliacion,
    }: {
        id: string
        name: string
        username: string
        token: string
        fecha_last_activity: string
        fecha_conciliacion: string
    }): void {
        localStorage.setItem('providerId', id)
        localStorage.setItem('providerName', name)
        localStorage.setItem('providerUserName', username)
        localStorage.setItem('providerToken', token)
        localStorage.setItem(
            'lastActivity',
            this.helperService.formatDatesWithRegex({
                dateStr: fecha_last_activity,
            }),
        )
        localStorage.setItem(
            'providerTokenConciliationDate',
            this.helperService.formatDatesWithRegex({
                dateStr: fecha_conciliacion,
            }),
        )
    }

    /**
     * Gestiona el inicio de sesión exitoso y almacena la información del usuario
     * @param {Object} params - Parámetros de la sesión
     * @param {any} params.response - Respuesta del servidor con los datos de sesión
     * @param {any} params.loginProviderFormValues - Valores del formulario de inicio de sesión
     * @returns {void}
     */
    public loginSession({
        response,
        loginProviderFormValues,
    }: {
        response: any
        loginProviderFormValues: any
    }): void {
        const { providerUsername } = loginProviderFormValues

        const { done, msg, fechaHora, fechaConciliacion, token, data } =
            response

        if (done && done?.toLowerCase() === 'false') {
            return void this.helperService.toastAlert({
                title: msg.length ? msg : 'Algo salió mal',
                icon: 'error',
                position: 'top',
            })
        }

        const {
            Table: [{ pro_cve, pro_nombre }],
        } = data

        this.saveInfoInProv({
            id: pro_cve?.toString(),
            name: pro_nombre,
            username: providerUsername,
            token,
            fecha_last_activity: fechaHora,
            fecha_conciliacion: fechaConciliacion,
        })

        this.helperService.toastAlert({
            title: msg.length ? msg : 'Ok',
            icon: 'success',
            timer: 1500,
        })

        this.router.navigate(['/'])
    }

    /**
     * Cierra la sesión del usuario actual
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @throws {Error} Error si no hay sesión activa o si ocurre un error en el servidor
     */
    public logoutSession(): Observable<any> {
        const providerId = localStorage.getItem('providerId')
        const providerToken = localStorage.getItem('providerToken')

        if (!providerId || !providerToken) {
            this.helperService.toastAlert({
                title: 'No se ha iniciado sesión',
                icon: 'error',
                timer: 1000,
            })

            this.clearSessions()

            return throwError(() => EMPTY)
        }

        return defer(() =>
            this.http.post(`${environment.API_URL}/Logout.aspx`, {}),
        ).pipe(
            tap(() => this.clearSessions()),
            catchError((err) => {
                console.error(err)

                this.helperService.toastAlert({
                    title: 'Algo salió mal',
                    icon: 'error',
                })

                return throwError(() => err)
            }),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
