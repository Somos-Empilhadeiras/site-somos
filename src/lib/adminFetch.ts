/** fetch para as rotas do admin: se a sessão expirou, volta para o login. */
export async function adminFetch(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, init);
  if (res.status === 401) {
    alert('Sua sessão expirou. Entre novamente para continuar.');
    window.location.href = '/admin/login';
  }
  return res;
}
