export const allowedOrigins = ['http://localhost:5173', 'https://greencart-frontend-pink.vercel.app']
if (process.env.CLIENT_ORIGIN) allowedOrigins.push(process.env.CLIENT_ORIGIN)
