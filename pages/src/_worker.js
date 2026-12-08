// Same-origin proxy keeps admin cookies and CSRF protection on the Pages site.
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(path.startsWith("/api/") || path.startsWith("/media/") || path.startsWith('/vehiculo/') || ['/robots.txt','/sitemap.xml','/','/vehiculos','/nosotros','/contacto','/vehiculos/','/nosotros/','/contacto/','/financiacion','/financiacion/','/vende-tu-usado','/vende-tu-usado/','/preguntas-frecuentes','/preguntas-frecuentes/'].includes(path)) {
      if(!env.BACKEND)return new Response("El backend todavía no está conectado.",{status:503});
      return env.BACKEND.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
