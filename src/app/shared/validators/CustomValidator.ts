// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'

/**
 * Clase que contiene validadores personalizados para formularios reactivos de Angular.
 * Estos validadores pueden ser reutilizados en cualquier formulario de la aplicación.
 */
export class CustomValidator {
    /**
     * Validador que comprueba si dos campos de contraseña coinciden.
     * Se utiliza para validar que la contraseña nueva y su confirmación sean iguales.
     *
     * @param control - Control del formulario que contiene los campos 'newPassword' y 'confirmPassword'
     * @returns
     * - null si las contraseñas coinciden o los campos no han sido modificados
     * - {passwordMismatch: true} si las contraseñas no coinciden
     */
    static passwordsMatch: ValidatorFn = (
        control: AbstractControl,
    ): ValidationErrors | null => {
        const newPassword = control.get('newPassword')
        const confirmPassword = control.get('confirmPassword')

        if (
            !newPassword ||
            !confirmPassword ||
            newPassword?.pristine ||
            confirmPassword?.pristine
        ) {
            return null
        }

        return newPassword?.value === confirmPassword?.value
            ? null
            : { passwordMismatch: true }
    }

    /**
     * Validador que comprueba si un campo de texto contiene caracteres de inyección SQL.
     * Se utiliza para prevenir ataques de inyección SQL en formularios de la aplicación.
     *
     * @param control - Control del formulario que contiene el campo a validar
     * @returns
     * - null si el campo no contiene caracteres de inyección SQL
     * - {sqlInjection: true} si el campo contiene caracteres de inyección SQL
     */
    static sqlInjection: ValidatorFn = (
        control: AbstractControl,
    ): ValidationErrors | null => {
        if (!control.value || typeof control.value !== 'string') {
            return null
        }

        const value = control.value.toLowerCase()

        // Detectar patrones comunes de inyección SQL
        const commonPatterns = [
            /(\s|^)(select|insert|update|delete|drop|alter|create|truncate)(\s|$)/, // Comandos SQL básicos
            /(\s|^)(union(\s+all)?|exec|execute|xp_cmdshell)/, // Operadores y funciones peligrosas
            /['"];(\s*)(\w+(\s*)=|--|\/\*|\*\/)/, // Cierre de cadenas y comentarios
            /--(\s*)$/, // Comentarios de línea
            /\/\*.*?\*\//, // Comentarios de bloque
            /(\s|^)(into(\s+)+outfile|load_file|benchmark|sleep)/, // Funciones potencialmente peligrosas
            /(\s|^)(information_schema|sys\.)/, // Acceso a esquemas del sistema
            /(\s|^)(waitfor(\s+)+delay|waitfor(\s+)+time)/, // Técnicas de retraso (SQL Server)
            /(\s|^)(from(\s+)+dual|where(\s+)+\d+=\d+)/, // Patrones comunes en ataques
            /(['"]);.*(select|insert|update|delete)/i, // Inyección de comandos después de cerrar comillas
        ]

        // Caracteres especiales sospechosos
        const suspiciousChars = /(['";]|&&|\|\||@@|!!|\^\^|#|\$\$)/

        // Lista de palabras clave SQL comunes que podrían indicar un ataque
        const sqlKeywords = [
            'select',
            'insert',
            'update',
            'delete',
            'drop',
            'alter',
            'create',
            'truncate',
            'union',
            'where',
            'from',
            'join',
            'having',
            'group by',
            'order by',
            'execute',
            'exec',
            'sp_',
            'xp_',
            'sysobjects',
            'syscolumns',
            'table',
            'into outfile',
            'load_file',
            'sleep',
            'benchmark',
            'information_schema',
            'concat',
            'version()',
            'database()',
            'user()',
            'procedure',
            'declare',
            'varchar',
            'values',
            'substring',
        ]

        // Comprobar si hay patrones comunes de inyección SQL
        for (const pattern of commonPatterns) {
            if (pattern.test(value)) {
                return { sqlInjection: true, type: 'pattern' }
            }
        }

        // Comprobar si hay caracteres especiales sospechosos
        if (suspiciousChars.test(value)) {
            return { sqlInjection: true, type: 'character' }
        }

        // Comprobar si hay palabras clave SQL con manejo de espacios en blanco
        for (const keyword of sqlKeywords) {
            // Crear un patrón que busque la palabra clave como una palabra completa
            // rodeada por espacios o caracteres de puntuación
            const wordBoundaryPattern = new RegExp(
                `(\\s|^|[\\(,;])${keyword}(\\s|$|[\\),;])`,
                'i',
            )
            if (wordBoundaryPattern.test(value)) {
                return { sqlInjection: true, type: 'keyword' }
            }
        }

        // Comprobar combinaciones sospechosas de comillas y operadores
        if (/['"].*['"].*=/i.test(value) || /=['"].*['"].*--/i.test(value)) {
            return { sqlInjection: true, type: 'combination' }
        }

        return null
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
