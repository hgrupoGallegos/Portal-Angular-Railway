// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { Route } from '@angular/router'

/**
 * Rutas de autenticación para el módulo de Auth
 * @constant {Route[]} authRoutes
 * @description Define las rutas relacionadas con la autenticación del usuario, incluyendo:
 * - Redirección por defecto a login
 * - Página de inicio de sesión
 * - Página de recuperación de contraseña
 */
export const authRoutes: Route[] = [
    {
        /**
         * Ruta raíz que redirige al login
         * @type {Route}
         */
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
    },
    {
        /**
         * Ruta para la página de inicio de sesión
         * @type {Route}
         * @description Carga el componente LoginComponent de forma lazy
         */
        path: 'login',
        loadComponent: () =>
            import('./login/login.component').then((m) => m.LoginComponent),
    },
    {
        /**
         * Ruta para la página de recuperación de contraseña
         * @type {Route}
         * @description Carga el componente RecoverPasswordComponent de forma lazy
         */
        path: 'recover-password',
        loadComponent: () =>
            import('./recover-password/recover-password.component').then(
                (m) => m.RecoverPasswordComponent,
            ),
    },
]

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
