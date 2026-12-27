import api from './index.js';
import { admin } from './admin.js';

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    return pathname === '/admin' || pathname.startsWith('/admin/') ? admin(request, env) : api.fetch(request, env);
  },
};