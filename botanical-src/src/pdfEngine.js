import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Reuse one worker across the poster, inline reader and drawing inspector.
let enginePromise;
export function prepareEngine(){
  if(!enginePromise)enginePromise=import('pdfjs-dist').then(async pdfjs=>{
    pdfjs.GlobalWorkerOptions.workerSrc=pdfWorkerUrl;
    const worker=new pdfjs.PDFWorker({name:'portfolio-reader'});
    await worker.promise;
    return {pdfjs,worker};
  }).catch(error=>{enginePromise=null;throw error;});
  return enginePromise;
}

export function pagesToWarm(page, mobile) {
  if (!mobile) return [page + 1, page - 1];
  const connection = navigator.connection;
  if (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)) return [];
  // Keep a previous page that's already cached. Never start two background
  // downloads at once on mobile, especially after rotating the device.
  return [page + 1];
}
