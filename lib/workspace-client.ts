// Memory only, per document. No localStorage or shared tab storage.
// All cloud data requests are bound to the workspace loaded with this page.
let code="";
export function setClientWorkspace(value:string){code=value}
export function workspaceURL(path:string){return path+(path.includes("?")?"&":"?")+"workspace="+encodeURIComponent(code)}
export function workspaceFetch(path:string,init?:RequestInit){return fetch(workspaceURL(path),init)}
