import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable({providedIn: 'root'})
export class OcService {
    private http = inject(HttpClient);

    constructor(){
        // this.upXml();
    }

    async upXml(sweet:any,ordenes:any){
        this.http.post(`${ environment.API_URL_TEST}/FacturasUpload.aspx`,{
            params: {
                files : sweet,
                __facxml    : sweet,
                ordenes     : ordenes,
                idProveedor : 244,
                nomfac      : 12321,
                rfcGallegos : "",
                lastActivity: "",
                token       : ""
            }
        }).subscribe((resp) => {
            console.log({ resp });
        })
    } 
}