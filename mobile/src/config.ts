const apiUrl = process.env.EXPO_PUBLIC_API_URL

if (!apiUrl) {
    throw new Error('EXPO_PUBLIC_API_URL manquant dans mobile/.env')
}

export const API_URL = apiUrl.replace(/\/+$/, '')
