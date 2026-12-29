export const allowedOrigins = [
    'http://localhost:5173',
    'https://greencart-frontend-pink.vercel.app',
    'https://greencart.shudhanshu.live',
]

if (process.env.CLIENT_ORIGIN) {
    for (const origin of process.env.CLIENT_ORIGIN.split(',')) {
        const normalized = origin.trim().replace(/\/+$/, '')
        if (normalized && !allowedOrigins.includes(normalized)) {
            allowedOrigins.push(normalized)
        }
    }
}
