// Servidor: archivos estáticos + validación del formulario en el servidor.
// No hay claves ni contraseñas en el código. Variables opcionales: PORT, WHATSAPP.
const express = require('express'), helmet = require('helmet'), rateLimit = require('express-rate-limit'), path = require('path');
const WA = (process.env.WHATSAPP || '528129163851').replace(/\D/g, '');
const prod = process.env.NODE_ENV === 'production';
const app = express();
app.disable('x-powered-by'); app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", 'https://fonts.googleapis.com'],
  fontSrc: ['https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"],
  objectSrc: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"], frameAncestors: ["'none'"],
  upgradeInsecureRequests: prod ? [] : null } } }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use(express.json({ limit: '4kb' }));

const TIPOS = ['Casa nueva', 'Remodelación', 'Ampliación', 'Planos y permisos'];
const limpia = (s, multi) => String(s).normalize('NFKC')
  .replace(multi ? /[\u0000-\u0009\u000b-\u001f\u007f<>]/g : /[\u0000-\u001f\u007f<>]/g, ' ')
  .replace(multi ? /[ \t]+/g : /\s+/g, ' ').trim();
const contactLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false,
  message: { ok: false, error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' } });
const fail = (res, m) => res.status(400).json({ ok: false, error: m });

app.post('/api/contact', contactLimit, (req, res) => {
  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) return fail(res, 'Solicitud no válida.');
  if (b.website) return res.json({ ok: true, url: null });                 // honeypot: los bots lo llenan
  const age = Date.now() - Number(b.t);                                     // formulario enviado demasiado rápido
  if (!(age > 2500 && age < 6 * 3600 * 1000)) return fail(res, 'Espera un momento e inténtalo de nuevo.');
  if ([b.nombre, b.tipo, b.msg].some(v => typeof v !== 'string')) return fail(res, 'Datos no válidos.');
  const nombre = limpia(b.nombre), msg = limpia(b.msg, true);
  if (nombre.length < 2 || nombre.length > 60 || !/^[\p{L}\p{M}' .-]+$/u.test(nombre)) return fail(res, 'Revisa tu nombre.');
  if (!TIPOS.includes(b.tipo)) return fail(res, 'Tipo de proyecto no válido.');
  if (msg.length < 10 || msg.length > 600) return fail(res, 'El mensaje debe tener entre 10 y 600 caracteres.');
  if ((msg.match(/https?:\/\/|www\./gi) || []).length > 1) return fail(res, 'Quita los enlaces del mensaje.');
  const text = `Hola Arquitecto Juan Lopez, soy ${nombre}.\nProyecto: ${b.tipo}.\n${msg}`;
  res.json({ ok: true, url: `https://wa.me/${WA}?text=${encodeURIComponent(text)}` });
});

app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));
app.use((req, res) => res.status(404).type('text').send('No encontrado'));
app.use((err, req, res, next) => res.status(400).json({ ok: false, error: 'Solicitud no válida.' }));
app.listen(process.env.PORT || 3000, () => console.log('Listo en http://localhost:' + (process.env.PORT || 3000)));
