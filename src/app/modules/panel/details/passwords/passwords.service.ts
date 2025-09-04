// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@env/environment'
import { defer, Observable } from 'rxjs'

/**
 * Servicio de Gestión de Contraseñas
 * @class PasswordsService
 * @description Proporciona funcionalidades para el cambio y restablecimiento
 * de contraseñas de usuario, gestionando la comunicación con el servidor
 * para procesar las solicitudes de actualización de credenciales.
 */
@Injectable({
    providedIn: 'root',
})
export class PasswordsService {
    /**
     * Cliente HTTP para realizar peticiones al servidor
     * @private
     */
    private http: HttpClient = inject(HttpClient)

    /**
     * Procesa la solicitud de cambio de contraseña
     * @public
     * @param {FormData} formData - Datos del formulario con la información de cambio de contraseña
     * @returns {Observable<any>} Observable con la respuesta del servidor
     * @description Envía una solicitud POST al endpoint de restablecimiento de contraseña
     * utilizando FormData. La solicitud se crea de manera diferida usando defer() para
     * asegurar que se obtiene la URL más reciente del environment.
     *
     * @example
     * // Ejemplo de uso
     * const formData = new FormData();
     * formData.append('passactual', 'contraseñaActual');
     * formData.append('pass1', 'nuevaContraseña');
     * formData.append('pass2', 'confirmacionContraseña');
     *
     * passwordsService.changePassword(formData).subscribe({
     *   next: (response) => {
     *     // Manejar respuesta exitosa
     *   },
     *   error: (error) => {
     *     // Manejar error
     *   }
     * });
     *
     * @returns Estructura esperada de la respuesta:
     * {
     *   done: string,    // 'true' o 'false' indicando éxito
     *   msg: string,     // mensaje de respuesta
     *   correo?: string, // correo del usuario (opcional)
     *   rfc?: string     // RFC del usuario (opcional)
     * }
     */
    public changePassword(formData: FormData): Observable<any> {
        return defer(() =>
            this.http.post(
                `${environment.API_URL}/ReestablecePassword.aspx`,
                formData,
            ),
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
