import api from './index.js';
import { admin } from './admin.js';
import { cms, image, publicContent } from './cms.js';

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/images/')) return image(request, env);
    if (pathname === '/api/content') return publicContent(env);
    if (pathname === '/admin/content') return cms(request, env);
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return admin(request, env);
    return api.fetch(request, env);
  },
};